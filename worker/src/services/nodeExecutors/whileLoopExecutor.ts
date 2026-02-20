import { NodeData, ExecutorResult } from './types';

/**
 * While Loop Executor
 * 
 * Evaluates a condition and loops back if true.
 * Returns LOOP systemAction to tell the engine to re-execute this node's chain.
 * 
 * Config:
 * {
 *   field: string,           // Dot-path to value in input
 *   operator: string,        // Comparison operator
 *   value: any,              // Value to compare against
 *   maxIterations: number,   // Safety limit (default: 100)
 * }
 */
export const executeWhileLoop = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const { field, operator, value, maxIterations } = config;
  const maxIter = maxIterations || 100;

  // Track iteration count
  const inputObj = input as any;
  const currentIteration = (inputObj?._loopIteration || 0) + 1;

  if (currentIteration > maxIter) {
    console.warn(`[WhileLoopExecutor] Node ${node.id} — Max iterations (${maxIter}) reached, stopping loop`);
    return {
      output: {
        ...(input as object),
        _loopIteration: currentIteration,
        _loopStopped: true,
        _loopReason: 'max_iterations',
        nodeId: node.id,
        timestamp: new Date().toISOString(),
      },
    };
  }

  // Evaluate condition
  const fieldValue = field ? field.split('.').reduce((obj: any, key: string) => obj?.[key], input) : undefined;
  const conditionMet = evaluateLoopCondition(fieldValue, operator || '==', value);

  console.log(`[WhileLoopExecutor] Node ${node.id} — Iteration ${currentIteration}/${maxIter}, condition: ${conditionMet}`);

  if (conditionMet) {
    // Continue looping
    return {
      output: {
        ...(input as object),
        _loopIteration: currentIteration,
        _loopContinue: true,
        nodeId: node.id,
        timestamp: new Date().toISOString(),
      },
      systemAction: {
        type: 'LOOP',
        loopBack: true,
      },
    };
  }

  // Condition no longer met — exit loop
  return {
    output: {
      ...(input as object),
      _loopIteration: currentIteration,
      _loopStopped: true,
      _loopReason: 'condition_false',
      nodeId: node.id,
      timestamp: new Date().toISOString(),
    },
  };
};

function evaluateLoopCondition(fieldValue: any, operator: string, compareValue: any): boolean {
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
    case 'is_true':
      return !!fieldValue;
    case 'is_false':
      return !fieldValue;
    default:
      return false;
  }
}
