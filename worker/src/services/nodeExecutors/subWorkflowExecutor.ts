import { NodeData, ExecutorResult } from './types';

/**
 * Sub-Workflow Executor
 * 
 * Calls another workflow as a sub-routine.
 * In production, this would trigger a nested execution.
 * 
 * Config:
 * {
 *   workflowId: string,      // ID of the workflow to call
 *   workflowName?: string,   // Display name
 *   inputMapping?: Record<string, string>,  // Map current data to sub-workflow input
 * }
 */
export const executeSubWorkflow = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const { workflowId, workflowName, inputMapping } = config;

  if (!workflowId) {
    throw new Error(`[SubWorkflowExecutor] Node ${node.id}: "workflowId" is required`);
  }

  console.log(`[SubWorkflowExecutor] Node ${node.id} — Calling workflow: ${workflowName || workflowId}`);

  // Build sub-workflow input from mapping
  let subInput: Record<string, any> = { ...(input as object) };
  if (inputMapping && typeof inputMapping === 'object') {
    const mapped: Record<string, any> = {};
    for (const [targetKey, sourceKey] of Object.entries(inputMapping)) {
      mapped[targetKey] = (input as any)?.[sourceKey as string];
    }
    subInput = mapped;
  }

  // In production: trigger a nested WorkflowExecution and await its result
  // For now: simulate the sub-workflow call
  await new Promise((resolve) => setTimeout(resolve, 100));

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      subWorkflowId: workflowId,
      subWorkflowName: workflowName,
      message: `Sub-workflow "${workflowName || workflowId}" executed successfully`,
      result: subInput,
      prevInput: input,
    },
  };
};
