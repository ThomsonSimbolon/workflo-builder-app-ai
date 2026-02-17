import { NodeData, ExecutorResult } from './types';
import { get } from 'lodash';

/**
 * For Each Executor
 * 
 * Iterates over an array and triggers execution for each item.
 * 
 * Config:
 * {
 *   itemsPath: 'data.users',
 * }
 */
export const executeForEach = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const itemsPath = config.itemsPath;
  
  const items = itemsPath ? get(input, itemsPath) : [];

  if (!Array.isArray(items)) {
      console.warn(`[ForEachExecutor] Node ${node.id} - itemsPath "${itemsPath}" did not resolve to an array. Found:`, typeof items);
      return { output: { ...input as object, _itemsEmpty: true } };
  }

  console.log(`[ForEachExecutor] Node ${node.id} - Iterating over ${items.length} items`);

  // The Engine needs to know: "Run the NEXT node multiple times, once for each item".
  // We return a special systemAction to spawn multiple contexts.
  
  return {
    output: { ...input as object }, // default output (maybe just pass through?)
    systemAction: {
        type: 'SPAWN_ITERATOR',
        items: items.map((item, index) => ({
            item,
            index,
            total: items.length,
            // Merge into a context-friendly shape
            // The next node will receive THIS object as input
            ...item 
        }))
    }
  };
};
