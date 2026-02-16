import { NodeData, ExecutorResult } from './types';

/**
 * Delay Executor
 * 
 * Waits for a configurable duration before passing data through.
 * Useful for rate limiting, polling intervals, or staged execution.
 * 
 * Expected node.data.config shape:
 * {
 *   delayMs: number,  // Delay in milliseconds (default 1000, max 300000 = 5 min)
 * }
 */
export const executeDelay = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const delayMs = Math.min(Math.max(config.delayMs || 1000, 100), 300_000); // Clamp: 100ms – 5 min

  console.log(`[DelayExecutor] Node ${node.id} — waiting ${delayMs}ms`);

  await new Promise((resolve) => setTimeout(resolve, delayMs));

  console.log(`[DelayExecutor] Node ${node.id} — delay complete`);

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      delayMs,
      message: `Delayed ${delayMs}ms`,
      prevInput: input,
    },
  };
};
