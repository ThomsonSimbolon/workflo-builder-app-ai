import { NodeData, ExecutorResult } from './types';

/**
 * Merge / Join Executor
 * 
 * Combines data from multiple parallel branches into a single output.
 * 
 * Config:
 * {
 *   mode: 'wait_all' | 'first',   // wait_all: collect all inputs, first: take first arrival
 * }
 */
export const executeMerge = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const mode = config.mode || 'wait_all';

  console.log(`[MergeExecutor] Node ${node.id} — Mode: ${mode}`);

  // In production with wait_all mode, the execution engine would buffer
  // inputs from multiple branches and only release when all arrive.
  // For now: pass through the input and mark as merged.

  const mergedData = Array.isArray(input) ? input : [input];

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      mode,
      merged: true,
      branchCount: mergedData.length,
      data: mergedData.length === 1 ? mergedData[0] : mergedData,
      prevInput: input,
    },
  };
};
