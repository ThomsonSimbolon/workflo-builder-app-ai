import { NodeData, ExecutorResult } from './types';
import { get } from 'lodash';

/**
 * Filter Executor
 * 
 * Filters an array from the input based on a condition.
 * 
 * Config:
 * {
 *   itemsPath: string,     // Dot-notation path to array (e.g. 'data.users')
 *   field: string,         // Field within each item to evaluate
 *   operator: string,      // '==' | '!=' | '>' | '<' | 'contains' | 'exists'
 *   value: any,            // Value to compare against
 * }
 */
export const executeFilter = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const { itemsPath, field, operator, value } = config;

  const items = itemsPath ? get(input, itemsPath) : input;

  if (!Array.isArray(items)) {
    console.warn(`[FilterExecutor] Node ${node.id} — itemsPath "${itemsPath}" is not an array`);
    return {
      output: {
        nodeId: node.id,
        timestamp: new Date().toISOString(),
        filtered: [],
        originalCount: 0,
        filteredCount: 0,
        prevInput: input,
      },
    };
  }

  const filteredItems = items.filter((item) => {
    const fieldValue = field ? get(item, field) : item;
    return evaluateFilter(fieldValue, operator || 'exists', value);
  });

  console.log(`[FilterExecutor] Node ${node.id} — ${items.length} → ${filteredItems.length} items`);

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      filtered: filteredItems,
      originalCount: items.length,
      filteredCount: filteredItems.length,
      prevInput: input,
    },
  };
};

function evaluateFilter(fieldValue: any, operator: string, compareValue: any): boolean {
  switch (operator) {
    case '==':
    case 'equals':
      return fieldValue == compareValue;
    case '!=':
    case 'not_equals':
      return fieldValue != compareValue;
    case '>':
    case 'gt':
      return Number(fieldValue) > Number(compareValue);
    case '<':
    case 'lt':
      return Number(fieldValue) < Number(compareValue);
    case '>=':
    case 'gte':
      return Number(fieldValue) >= Number(compareValue);
    case '<=':
    case 'lte':
      return Number(fieldValue) <= Number(compareValue);
    case 'contains':
      return String(fieldValue).includes(String(compareValue));
    case 'not_contains':
      return !String(fieldValue).includes(String(compareValue));
    case 'exists':
      return fieldValue !== undefined && fieldValue !== null;
    default:
      return true;
  }
}
