import { NodeData, ExecutorResult } from './types';

/**
 * Schedule Timer Executor
 * 
 * Implements a cron-based scheduling delay.
 * Calculates the next run time from a CRON expression and returns a DELAY systemAction.
 * 
 * Config:
 *   cron: string            - CRON expression (e.g. every 5 minutes)
 *   fixedDelayMs?: number   - Alternative: fixed delay in ms
 */
export const executeScheduleTimer = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const { cron, fixedDelayMs } = config;

  // Calculate delay: use fixed delay if provided, otherwise estimate from cron
  let delayMs = fixedDelayMs || 60000; // Default 1 minute

  if (cron && !fixedDelayMs) {
    // Simple heuristic: parse the cron to estimate interval
    // In production, use a library like 'cron-parser' for exact calculation
    const parts = cron.split(' ');
    if (parts.length >= 5) {
      const minutePart = parts[0];
      if (minutePart.startsWith('*/')) {
        const interval = parseInt(minutePart.slice(2), 10);
        if (!isNaN(interval)) {
          delayMs = interval * 60 * 1000;
        }
      }
    }
  }

  console.log(`[ScheduleTimerExecutor] Node ${node.id} — Scheduling delay: ${delayMs}ms (cron: ${cron || 'N/A'})`);

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      cron: cron || null,
      scheduledDelayMs: delayMs,
      nextRunAt: new Date(Date.now() + delayMs).toISOString(),
      prevInput: input,
    },
    systemAction: {
      type: 'DELAY',
      delayMs,
    },
  };
};
