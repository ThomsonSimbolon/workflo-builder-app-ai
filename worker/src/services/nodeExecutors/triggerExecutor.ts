import { NodeData, ExecutorResult } from './types';

/**
 * Trigger Executor
 * 
 * The entry-point of every workflow. It simply passes the execution
 * context (input) through as output so downstream nodes can consume it.
 */
export const executeTrigger = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  console.log(`[TriggerExecutor] Node ${node.id} — forwarding context`);

  return {
    output: {
      message: 'Trigger activated',
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      data: input ?? {},
    },
  };
};
