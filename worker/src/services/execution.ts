import { WorkflowExecution, WorkflowVersion, WorkflowExecutionStep } from '../models';
import { publishEvent } from './pubsub';
import { addNodeJob } from './queue';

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
}

interface WorkflowDefinition {
  nodes: NodeData[];
  edges: EdgeData[];
}

export const executeNode = async (executionId: string, workflowVersionId: string, nodeId: string, input: any, isLastAttempt: boolean = false) => {
  console.log(`[Execution Service] Starting node execution: ${nodeId} (Execution: ${executionId})`);

  let node: NodeData | undefined;

  try {
    // 1. Fetch Workflow Version (Definition)
    const version = await WorkflowVersion.findByPk(workflowVersionId);
    if (!version) {
      throw new Error(`Workflow Version ${workflowVersionId} not found`);
    }

    const definition = version.definition as WorkflowDefinition;
    const { nodes, edges } = definition;

    node = nodes.find((n) => n.id === nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found in version ${workflowVersionId}`);
    }

    // 2. Create/Update Step Record (RUNNING)
    const step = await WorkflowExecutionStep.create({
      executionId,
      nodeId: node.id,
      status: 'RUNNING',
      startedAt: new Date(),
      input,
    });

    // 3. Emit Event: node_running
    await publishEvent('workflow-events', {
      executionId,
      type: 'step:start',
      data: { nodeId: node.id, status: 'RUNNING' }
    });

    // 4. EXECUTE LOGIC (Simulation)
    console.log(`[Execution Service] Executing logic for ${node.type}...`);
    
    // Simulate work
    await new Promise((resolve) => {
        setTimeout(resolve, 800);
    });

    // Mock Output
    const output = {
      message: `${node.type} executed successfully`,
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      prevInput: input
    };

    // 5. Update Step Record (COMPLETED)
    await step.update({
      status: 'COMPLETED',
      completedAt: new Date(),
      output,
    });

    // 6. Emit Event: node_success
    await publishEvent('workflow-events', {
      executionId,
      type: 'step:complete',
      data: { nodeId: node.id, status: 'COMPLETED', output }
    });

    // 7. Find Next Nodes & Enqueue
    const outgoingEdges = edges.filter((e) => e.source === node!.id);
    
    if (outgoingEdges.length === 0) {
      console.log(`[Execution Service] Workflow End reached at node ${node!.id}`);
    }

    for (const edge of outgoingEdges) {
      const nextNode = nodes.find((n) => n.id === edge.target);
      if (nextNode) {
        console.log(`[Execution Service] Enqueuing next node: ${nextNode.id}`);
        // Extract policy from Next Node definition
        const policy = nextNode.executionPolicy;
        
        await addNodeJob({
          executionId,
          workflowVersionId,
          nodeId: nextNode.id,
          input: output,
        }, {
             retryCount: policy?.retryCount,
             timeout: policy?.timeout,
        });
      }
    }

  } catch (error: any) {
    console.error(`[Execution Service] Node ${nodeId} failed:`, error);
    
    const policy = node?.executionPolicy;
    const errorStrategy = policy?.errorStrategy || 'FAIL';

    // Handle "CONTINUE" strategy ONLY if this is the last attempt
    if (isLastAttempt && errorStrategy === 'CONTINUE') {
         console.warn(`[Execution Service] Node ${nodeId} failed (Final Attempt). Strategy: CONTINUE. Proceeding...`);
         
         // Mark Step as FAILED (but we don't throw, allowing workflow to proceed)
         const step = await WorkflowExecutionStep.findOne({
            where: { executionId, nodeId, status: 'RUNNING' }
          });
          
          if (step) {
            await step.update({
              status: 'FAILED',
              completedAt: new Date(),
              error: error.message,
            });
          }
      
          // Emit Event: node_failed (but continued)
          await publishEvent('workflow-events', {
            executionId,
            type: 'execution:failed', 
            data: { nodeId, status: 'FAILED', error: error.message, continued: true }
          });

          // Enqueue Next Nodes (CONTINUE flow)
           const version = await WorkflowVersion.findByPk(workflowVersionId);
           if (version) {
               const definition = version.definition as WorkflowDefinition;
               const nextNodes = definition.edges
                   .filter(e => e.source === nodeId)
                   .map(e => definition.nodes.find(n => n.id === e.target))
                   .filter(n => !!n) as NodeData[];

               for (const nextNode of nextNodes) {
                   console.log(`[Execution Service] Enqueuing next node (after CONTINUE): ${nextNode.id}`);
                   await addNodeJob({
                       executionId,
                       workflowVersionId,
                       nodeId: nextNode.id,
                       input: { error: error.message, status: 'FAILED' }, // Pass error as input?
                   }, {
                       retryCount: nextNode.executionPolicy?.retryCount,
                       timeout: nextNode.executionPolicy?.timeout,
                   });
               }
           }
           return; // Return successfully so job is marked completed
    }

    // Default Failure Logic (FAIL strategy or not last attempt)
    const step = await WorkflowExecutionStep.findOne({
      where: { executionId, nodeId, status: 'RUNNING' }
    });
    
    if (step) {
      await step.update({
        status: 'FAILED',
        completedAt: new Date(),
        error: error.message,
      });
    }

    // Emit Event: node_failed
    await publishEvent('workflow-events', {
      executionId,
      type: 'execution:failed', 
      data: { nodeId, status: 'FAILED', error: error.message }
    });
    
    throw error; // Trigger BullMQ retry
  }
};
