import { NodeData, ExecutorResult } from './types';

/**
 * Parallel Executor
 * 
 * Fans out execution to multiple branches concurrently.
 * Uses SPAWN_PARALLEL systemAction to tell the engine to follow all output edges.
 * 
 * Config:
 * {
 *   branches: string[],  // e.g. ['Branch A', 'Branch B']
 * }
 */
export const executeParallel = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const branches = config.branches || ['Branch A', 'Branch B'];

  console.log(`[ParallelExecutor] Node ${node.id} — Spawning ${branches.length} parallel branches`);

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      parallelBranches: branches,
      message: `Spawned ${branches.length} parallel branches`,
      prevInput: input,
    },
    systemAction: {
      type: 'SPAWN_PARALLEL',
      branches,
    },
  };
};
