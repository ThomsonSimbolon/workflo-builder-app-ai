import { NodeData, ExecutorResult } from './types';

/**
 * Aggregator Executor
 * 
 * Collects and combines results from iterators or parallel branches.
 * 
 * Config:
 * {
 *   mode: 'array' | 'sum' | 'count' | 'concat',
 *   itemsPath?: string,    // Path to items if input is nested
 * }
 */
export const executeAggregator = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const mode = config.mode || 'array';
  const inputData = input as any;

  let result: any;

  switch (mode) {
    case 'sum':
      if (Array.isArray(inputData)) {
        result = inputData.reduce((acc: number, item: any) => acc + (Number(item) || 0), 0);
      } else {
        result = Number(inputData) || 0;
      }
      break;
    case 'count':
      result = Array.isArray(inputData) ? inputData.length : 1;
      break;
    case 'concat':
      if (Array.isArray(inputData)) {
        result = inputData.flat();
      } else {
        result = [inputData];
      }
      break;
    case 'array':
    default:
      result = Array.isArray(inputData) ? inputData : [inputData];
      break;
  }

  console.log(`[AggregatorExecutor] Node ${node.id} — Mode: ${mode}, Result items: ${Array.isArray(result) ? result.length : 1}`);

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      mode,
      aggregated: result,
      prevInput: input,
    },
  };
};
