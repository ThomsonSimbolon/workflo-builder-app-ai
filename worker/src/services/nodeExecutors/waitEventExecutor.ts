import { NodeData, ExecutorResult } from './types';

/**
 * Wait Event Executor
 * 
 * Pauses workflow execution until an external event is received.
 * 
 * Config:
 * {
 *   eventName: string,       // The event to wait for
 *   timeoutMs?: number,      // Max wait time (default: 3600000 = 1 hour)
 * }
 */
export const executeWaitEvent = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const { eventName, timeoutMs } = config;

  if (!eventName) {
    throw new Error(`[WaitEventExecutor] Node ${node.id}: "eventName" is required`);
  }

  console.log(`[WaitEventExecutor] Node ${node.id} — Waiting for event: "${eventName}"`);

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      waitingFor: eventName,
      timeoutMs: timeoutMs || 3600000,
      status: 'waiting',
      prevInput: input,
    },
    systemAction: {
      type: 'WAIT_EVENT',
      eventName,
    },
  };
};
