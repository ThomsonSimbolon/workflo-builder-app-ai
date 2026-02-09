import { WorkflowExecution, WorkflowVersion, WorkflowExecutionStep } from '../models';
import { publishEvent } from './pubsub';
import { addNodeJob } from './queue';

interface NodeData {
  id: string;
  type: string;
  data: { label: string };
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

export const executeNode = async (executionId: string, workflowVersionId: string, nodeId: string, input: any) => {
  console.log(`[Execution Service] Starting node execution: ${nodeId} (Execution: ${executionId})`);

  try {
    // 1. Fetch Workflow Version (Definition)
    // NOTE: In Priority 2, we will query WorkflowNode table directly.
    const version = await WorkflowVersion.findByPk(workflowVersionId);
    if (!version) {
      throw new Error(`Workflow Version ${workflowVersionId} not found`);
    }

    const definition = version.definition as WorkflowDefinition;
    const { nodes, edges } = definition;

    const node = nodes.find((n) => n.id === nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found in version ${workflowVersionId}`);
    }

    // 2. Create/Update Step Record (RUNNING)
    // Upsert is safer in case of retries, but for now create new step log or update existing?
    // User requirement: "Persist status".
    // Let's create a new step entry for this attempt.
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
      type: 'step:start', // Keeping existing event name for frontend compatibility
      data: { nodeId: node.id, status: 'RUNNING' }
    });

    // 4. EXECUTE LOGIC (Simulation)
    console.log(`[Execution Service] Executing logic for ${node.type}...`);
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate work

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
    const outgoingEdges = edges.filter((e) => e.source === node.id);
    
    if (outgoingEdges.length === 0) {
      console.log(`[Execution Service] Workflow End reached at node ${node.id}`);
      // Check if any other nodes are running? 
      // For now, if no next nodes, we might be done with this branch.
      // Detecting strict "Workflow Completion" in a distributed system is harder.
      // We can check if all steps are completed, but that requires a query.
      // For this refactor, we focus on Node Execution.
    }

    for (const edge of outgoingEdges) {
      const nextNode = nodes.find((n) => n.id === edge.target);
      if (nextNode) {
        console.log(`[Execution Service] Enqueuing next node: ${nextNode.id}`);
        await addNodeJob({
          executionId,
          workflowVersionId,
          nodeId: nextNode.id,
          input: output,
        });
      }
    }

  } catch (error: any) {
    console.error(`[Execution Service] Node ${nodeId} failed:`, error);

    // Update Step to FAILED
    // We need to find the step we created. 
    // Ideally we'd have the step ID, but we can query by executionId + nodeId + status=RUNNING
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
      type: 'execution:failed', // Frontend might treat this as full failure?
      // Actually, let's keep it node-specific if possible, or fail the workflow?
      // User says: "Node failure must NOT reset the entire workflow."
      // So we emit a node failure event.
      data: { nodeId, status: 'FAILED', error: error.message }
    });
    
    throw error; // Trigger BullMQ retry
  }
};
