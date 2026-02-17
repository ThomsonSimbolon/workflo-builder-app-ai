import { NodeData, ExecutorResult } from './types';

/**
 * Error Handler Executor
 * 
 * Basically a pass-through node that receives error context.
 * The heavy lifting is done by the upstream node catching the error 
 * and routing to this node via an 'error' edge.
 */
export const executeErrorHandler = async (node: NodeData, input: any): Promise<ExecutorResult> => {
  console.log(`[ErrorHandler] Node ${node.id} received error context:`, input);

  return {
    output: {
      ...input,
      _handled: true,
      timestamp: new Date().toISOString()
    }
  };
};
