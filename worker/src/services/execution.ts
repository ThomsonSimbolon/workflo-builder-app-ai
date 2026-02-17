import { WorkflowExecution, WorkflowVersion, WorkflowExecutionStep } from '../models';
import { publishEvent } from './pubsub';
import { addNodeJob } from './queue';
import { getExecutor, ExecutorResult } from './nodeExecutors';

interface NodeData {
  id: string;
  type: string;
  data: { label: string };
  executionPolicy?: {
    retryCount?: number;
    timeout?: number;
    errorStrategy?: 'FAIL' | 'CONTINUE';
  };
}

interface EdgeData {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
}

interface WorkflowDefinition {
  nodes: NodeData[];
  edges: EdgeData[];
}

/**
 * Transition the parent WorkflowExecution from PENDING → RUNNING
 * (only once, on the very first node to be processed).
 */
const ensureExecutionRunning = async (executionId: string): Promise<void> => {
  const execution = await WorkflowExecution.findByPk(executionId);
  if (execution && execution.status === 'PENDING') {
    execution.status = 'RUNNING';
    execution.startedAt = new Date();
    await execution.save();
    console.log(`[Execution Service] Execution ${executionId} → RUNNING`);
  }
};

/**
 * After a node completes (or fails with CONTINUE), check whether every
 * reachable node has been processed.  If so, finalise the execution.
 */
const tryFinaliseExecution = async (
  executionId: string,
  definition: WorkflowDefinition,
): Promise<void> => {
  const steps = await WorkflowExecutionStep.findAll({
    where: { executionId },
    attributes: ['nodeId', 'status'],
  });

  // Build a map of latest step status per nodeId
  const stepMap = new Map<string, string>();
  for (const step of steps) {
    stepMap.set(step.nodeId, step.status);
  }

  // All nodes that have registered at least one step
  const terminalStatuses = new Set(['COMPLETED', 'FAILED', 'SKIPPED']);

  // Check every node that has a step — are they all in a terminal state?
  for (const [, status] of stepMap) {
    if (!terminalStatuses.has(status)) {
      return; // At least one node is still running / pending
    }
  }

  // If we haven't processed every node in the graph yet, there may still
  // be jobs in the queue — only finalise when the number of finished nodes
  // covers all nodes reachable from the trigger.
  //
  // Simple heuristic: if stepMap size === 0 we definitely aren't done.
  if (stepMap.size === 0) return;

  // Check if there are still pending outgoing jobs (nodes in the graph
  // that have NOT been visited yet but are reachable).
  // We detect this by looking at edges: for every completed node, its
  // successor should also have a step record.  If not, jobs are still queued.
  for (const edge of definition.edges) {
    if (stepMap.has(edge.source) && !stepMap.has(edge.target)) {
      return; // A successor hasn't started yet — jobs are still pending
    }
  }

  // Determine overall status
  const hasFailed = Array.from(stepMap.values()).some((s) => s === 'FAILED');
  const finalStatus = hasFailed ? 'FAILED' : 'COMPLETED';

  const execution = await WorkflowExecution.findByPk(executionId);
  if (execution && execution.status === 'RUNNING') {
    execution.status = finalStatus;
    execution.completedAt = new Date();
    await execution.save();
    console.log(`[Execution Service] Execution ${executionId} → ${finalStatus}`);

    await publishEvent('workflow-events', {
      executionId,
      type: finalStatus === 'COMPLETED' ? 'execution:complete' : 'execution:failed',
      data: { status: finalStatus },
    });
  }
};

/**
 * Find-or-create a step record so BullMQ retries don't generate duplicates.
 */
const getOrCreateStep = async (
  executionId: string,
  nodeId: string,
  input: unknown,
): Promise<InstanceType<typeof WorkflowExecutionStep>> => {
  // If there's already a RUNNING (or FAILED from a previous attempt) step, reuse it
  let step = await WorkflowExecutionStep.findOne({
    where: { executionId, nodeId },
    order: [['createdAt', 'DESC']],
  });

  if (step) {
    // Reset for retry
    step.status = 'RUNNING';
    step.startedAt = new Date();
    step.error = null;
    step.output = null;
    step.completedAt = undefined;
    await step.save();
    return step;
  }

  // First attempt — create new
  return await WorkflowExecutionStep.create({
    executionId,
    nodeId,
    status: 'RUNNING',
    startedAt: new Date(),
    input: input as object,
  });
};

// ---------------------------------------------------------------------------
// Main entry-point — called by workflowWorker.ts
// ---------------------------------------------------------------------------

export const executeNode = async (
  executionId: string,
  workflowVersionId: string,
  nodeId: string,
  input: unknown,
  isLastAttempt: boolean = false,
) => {
  console.log(`[Execution Service] Starting node execution: ${nodeId} (Execution: ${executionId})`);

  let node: NodeData | undefined;
  let definition: WorkflowDefinition | undefined;

  try {
    // 1. Fetch Workflow Version (Definition)
    const version = await WorkflowVersion.findByPk(workflowVersionId);
    if (!version) {
      throw new Error(`Workflow Version ${workflowVersionId} not found`);
    }

    definition = version.definition as WorkflowDefinition;
    const { nodes, edges } = definition;

    node = nodes.find((n) => n.id === nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found in version ${workflowVersionId}`);
    }

    // 2. Transition Execution → RUNNING (idempotent, only first call matters)
    await ensureExecutionRunning(executionId);

    // 3. Find-or-create Step Record (prevents duplicates on retry)
    const step = await getOrCreateStep(executionId, nodeId, input);

    // 4. Emit Event: step:start
    await publishEvent('workflow-events', {
      executionId,
      type: 'step:start',
      data: { nodeId: node.id, status: 'RUNNING' },
    });

    // 5. EXECUTE LOGIC (Real Executors)
    console.log(`[Execution Service] Executing logic for ${node.type} (${node.data.label})...`);

    const executor = getExecutor(node);
    const result: ExecutorResult = await executor(node, input);
    const output = result.output;

    // 6. Update Step Record (COMPLETED)
    await step.update({
      status: 'COMPLETED',
      completedAt: new Date(),
      output,
    });

    // 7. Emit Event: step:complete
    await publishEvent('workflow-events', {
      executionId,
      type: 'step:complete',
      data: { nodeId: node.id, status: 'COMPLETED', output },
    });

    // 8. Handle System Actions (Control Flow)
    if (result.systemAction) {
        const action = result.systemAction;

        if (action.type === 'DELAY') {
             console.log(`[Execution Service] Node ${nodeId} requesting DELAY of ${action.delayMs}ms`);
             // Re-queue the SAME node with a delay
             await addNodeJob({
                 executionId,
                 workflowVersionId,
                 nodeId,
                 input: { ...input as object, _resume_after_delay: true }
             }, {
                 // We might want to preserve retry count? 
                 // actually, this is a "success" so resets retries usually.
                 // But wait, if it fails after delay? 
                 // Let's treat it as a new attempt sequence or continuation.
                 // For now: reset.
                 timeout: node.executionPolicy?.timeout,
                 // @ts-ignore
                 delay: action.delayMs
             });
             
             // We do NOT finalise execution here because this path is still "pending" (in the future)
             return; 
        }

        if (action.type === 'SPAWN_ITERATOR') {
             console.log(`[Execution Service] Node ${nodeId} spawning ${action.items?.length} iterator items`);
             const items = action.items || [];
             
             // Find the next node(s)
             // Typically iterator connects to ONE chain, but could be multiple.
             const outgoingEdges = edges.filter(e => e.source === node!.id);
             
             for (const edge of outgoingEdges) {
                 const nextNode = nodes.find(n => n.id === edge.target);
                 if (!nextNode) continue;

                 // For EACH item, spawn a job for the Next Node
                 // WARNING: High volume potential. 
                 // In production we'd batch this or use a cursor.
                 for (const itemContext of items) {
                     await addNodeJob({
                         executionId,
                         workflowVersionId,
                         nodeId: nextNode.id,
                         input: itemContext
                     }, {
                         retryCount: nextNode.executionPolicy?.retryCount,
                         timeout: nextNode.executionPolicy?.timeout
                     });
                 }
             }

             // We are done with THIS node.
             // The next nodes are enqueued.
        }
    } 
    // 9. Standard Next Node Logic (if no exclusive system action took over)
    else {
        // Find Next Nodes & Enqueue
        // Support GENERIC branching (Switch, Condition, etc)
        let outgoingEdges: EdgeData[];
        
        if (result.branch) {
          // If executor specifies a branch, only follow edges with matching sourceHandle
          outgoingEdges = edges.filter(
            (e) => e.source === node!.id && e.sourceHandle === result.branch
          );
          console.log(`[Execution Service] Branch: "${result.branch}", matched ${outgoingEdges.length} edge(s)`);
        } else {
          // Default: follow all outgoing edges
          outgoingEdges = edges.filter((e) => e.source === node!.id);
        }
    
        if (outgoingEdges.length === 0) {
          console.log(`[Execution Service] Leaf node reached at ${node!.id}`);
        }
    
        for (const edge of outgoingEdges) {
          const nextNode = nodes.find((n) => n.id === edge.target);
          if (nextNode) {
            console.log(`[Execution Service] Enqueuing next node: ${nextNode.id}`);
            const policy = nextNode.executionPolicy;
    
            await addNodeJob(
              {
                executionId,
                workflowVersionId,
                nodeId: nextNode.id,
                input: output,
              },
              {
                retryCount: policy?.retryCount,
                timeout: policy?.timeout,
              },
            );
          }
        }
    }

    // 9. Try to finalise the overall execution
    await tryFinaliseExecution(executionId, definition);

  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : String(error);
    console.error(`[Execution Service] Node ${nodeId} failed:`, errMessage);

    const policy = node?.executionPolicy;
    const errorStrategy = policy?.errorStrategy || 'FAIL';

    // -----------------------------------------------------------
    // Handle "CONTINUE" strategy ONLY on the last attempt
    // -----------------------------------------------------------
    if (isLastAttempt && errorStrategy === 'CONTINUE') {
      console.warn(
        `[Execution Service] Node ${nodeId} failed (Final Attempt). Strategy: CONTINUE. Proceeding...`,
      );

      // Mark Step as FAILED
      const step = await WorkflowExecutionStep.findOne({
        where: { executionId, nodeId, status: 'RUNNING' },
      });

      if (step) {
        await step.update({
          status: 'FAILED',
          completedAt: new Date(),
          error: errMessage,
        });
      }

      // Emit Event
      await publishEvent('workflow-events', {
        executionId,
        type: 'step:complete',
        data: { nodeId, status: 'FAILED', error: errMessage, continued: true },
      });

      // Enqueue Next Nodes (CONTINUE flow)
      const version = await WorkflowVersion.findByPk(workflowVersionId);
      if (version) {
        const def = version.definition as WorkflowDefinition;
        const nextNodes = def.edges
          .filter((e) => e.source === nodeId)
          .map((e) => def.nodes.find((n) => n.id === e.target))
          .filter((n): n is NodeData => !!n);

        for (const nextNode of nextNodes) {
          console.log(`[Execution Service] Enqueuing next node (after CONTINUE): ${nextNode.id}`);
          await addNodeJob(
            {
              executionId,
              workflowVersionId,
              nodeId: nextNode.id,
              input: { error: errMessage, status: 'FAILED' },
            },
            {
              retryCount: nextNode.executionPolicy?.retryCount,
              timeout: nextNode.executionPolicy?.timeout,
            },
          );
        }

        // Try to finalise (some paths may now be finished)
        await tryFinaliseExecution(executionId, def);
      }

      return; // Return successfully so BullMQ marks the job as completed
    }

    // -----------------------------------------------------------
    // Default Failure Logic (FAIL strategy or not last attempt)
    // -----------------------------------------------------------
    // -----------------------------------------------------------
    // Default Failure Logic (FAIL strategy or not last attempt)
    // -----------------------------------------------------------
    
    // Check for "Error Edge" (sourceHandle === 'error')
    // This allows connecting an Error Handler node to catch failures.
    // We can only do this if we successfully loaded the definition.
    const errorEdges = (definition && definition.edges) ? definition.edges.filter(
        (e) => e.source === nodeId && e.sourceHandle === 'error'
    ) : [];

    if (errorEdges.length > 0) {
        console.log(`[Execution Service] Node ${nodeId} failed but has ${errorEdges.length} error handler(s). Routing error...`);

        // Update step to FAILED (but handled)
        const step = await WorkflowExecutionStep.findOne({
          where: { executionId, nodeId, status: 'RUNNING' },
        });
        if (step) {
            await step.update({
                status: 'FAILED',
                completedAt: new Date(),
                error: errMessage,
            });
        }

        // Emit Event (FAILED)
        await publishEvent('workflow-events', {
            executionId,
            type: 'step:complete',
            data: { nodeId, status: 'FAILED', error: errMessage, handled: true },
        });

        // Enqueue Error Handler Nodes
        // valid 'nodes' should be available if 'definition' was available
        const allNodes = definition?.nodes || [];
        for (const edge of errorEdges) {
            const errorHandlerNode = allNodes.find((n) => n.id === edge.target);
            if (errorHandlerNode) {
                console.log(`[Execution Service] Enqueuing Error Handler: ${errorHandlerNode.id}`);
                await addNodeJob({
                    executionId,
                    workflowVersionId,
                    nodeId: errorHandlerNode.id,
                    input: {
                        error: errMessage,
                        failedNodeId: nodeId,
                        // potentially include original input too?
                        originalInput: input
                    }
                });
            }
        }
        
        // Try to finalise (the error path is now active)
         if (definition) await tryFinaliseExecution(executionId, definition);
         return; // Handled!
    }

    const step = await WorkflowExecutionStep.findOne({
      where: { executionId, nodeId, status: 'RUNNING' },
    });

    if (step) {
      await step.update({
        status: 'FAILED',
        completedAt: new Date(),
        error: errMessage,
      });
    }

    // Emit Event
    await publishEvent('workflow-events', {
      executionId,
      type: 'step:complete',
      data: { nodeId, status: 'FAILED', error: errMessage },
    });

    // If this is the last attempt with FAIL strategy → mark execution as FAILED
    if (isLastAttempt && errorStrategy === 'FAIL') {
      const execution = await WorkflowExecution.findByPk(executionId);
      if (execution && (execution.status === 'RUNNING' || execution.status === 'PENDING')) {
        execution.status = 'FAILED';
        execution.completedAt = new Date();
        await execution.save();
        console.log(`[Execution Service] Execution ${executionId} → FAILED (node ${nodeId} failed)`);

        await publishEvent('workflow-events', {
          executionId,
          type: 'execution:failed',
          data: { status: 'FAILED', failedNodeId: nodeId, error: errMessage },
        });
      }
    }

    throw error; // Trigger BullMQ retry
  }
};
