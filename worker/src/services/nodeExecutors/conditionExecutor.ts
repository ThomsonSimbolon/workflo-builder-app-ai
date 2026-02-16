import { NodeData, ExecutorResult } from './types';

/**
 * Condition Executor
 * 
 * Evaluates a simple condition and returns which branch to follow.
 * The result.branch ('true' | 'false') is used by the execution engine
 * to decide which outgoing edges to traverse.
 * 
 * Expected node.data.config shape:
 * {
 *   field: string,          // Dot-notation path to value in input (e.g. "data.status", "statusCode")
 *   operator: string,       // '==' | '!=' | '>' | '<' | '>=' | '<=' | 'contains' | 'exists'
 *   value: any,             // The value to compare against
 * }
 * 
 * Examples:
 *   { field: "statusCode", operator: "==", value: 200 }
 *   { field: "data.name", operator: "contains", value: "John" }
 *   { field: "data.items", operator: "exists", value: true }
 */

/** Safely resolve a dot-notation path from an object */
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => {
    if (current === undefined || current === null) return undefined;
    return current[key];
  }, obj);
}

/** Evaluate a condition against a value */
function evaluateCondition(fieldValue: any, operator: string, compareValue: any): boolean {
  switch (operator) {
    case '==':
    case 'equals':
      return fieldValue == compareValue; // Loose equality for flexibility
    case '===':
      return fieldValue === compareValue;
    case '!=':
    case 'not_equals':
      return fieldValue != compareValue;
    case '>':
      return Number(fieldValue) > Number(compareValue);
    case '<':
      return Number(fieldValue) < Number(compareValue);
    case '>=':
      return Number(fieldValue) >= Number(compareValue);
    case '<=':
      return Number(fieldValue) <= Number(compareValue);
    case 'contains':
      return String(fieldValue).includes(String(compareValue));
    case 'not_contains':
      return !String(fieldValue).includes(String(compareValue));
    case 'exists':
      return compareValue ? fieldValue !== undefined && fieldValue !== null : fieldValue === undefined || fieldValue === null;
    case 'is_empty':
      return !fieldValue || (Array.isArray(fieldValue) && fieldValue.length === 0) || fieldValue === '';
    case 'is_not_empty':
      return !!fieldValue && !(Array.isArray(fieldValue) && fieldValue.length === 0) && fieldValue !== '';
    default:
      console.warn(`[ConditionExecutor] Unknown operator: "${operator}", defaulting to false`);
      return false;
  }
}

export const executeCondition = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const { field, operator, value: compareValue } = config;

  if (!field || !operator) {
    console.warn(`[ConditionExecutor] Node ${node.id} — missing field or operator, defaulting to true`);
    return {
      output: {
        nodeId: node.id,
        timestamp: new Date().toISOString(),
        conditionResult: true,
        reason: 'No condition configured — defaulting to true',
        prevInput: input,
      },
      branch: 'true',
    };
  }

  const fieldValue = getNestedValue(input, field);
  const result = evaluateCondition(fieldValue, operator, compareValue);

  console.log(`[ConditionExecutor] Node ${node.id} — ${field} (${fieldValue}) ${operator} ${compareValue} → ${result}`);

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      conditionResult: result,
      field,
      fieldValue,
      operator,
      compareValue,
      prevInput: input,
    },
    branch: result ? 'true' : 'false',
  };
};
