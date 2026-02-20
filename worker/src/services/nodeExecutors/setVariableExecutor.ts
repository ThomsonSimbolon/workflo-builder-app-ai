import { NodeData, ExecutorResult } from './types';

/**
 * Set Variable Executor
 * 
 * Stores a variable in the workflow context for downstream nodes.
 * 
 * Config:
 * {
 *   variableName: string,   // The key name
 *   value: any,             // Static value
 *   expression?: string,    // Dynamic expression (dot-path from input)
 * }
 */
export const executeSetVariable = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const { variableName, value, expression } = config;

  if (!variableName) {
    throw new Error(`[SetVariableExecutor] Node ${node.id}: "variableName" is required`);
  }

  // Resolve value: if expression is provided, extract from input; otherwise use static value
  let resolvedValue: any = value;

  if (expression) {
    resolvedValue = expression.split('.').reduce((obj: any, key: string) => {
      if (obj === undefined || obj === null) return undefined;
      return obj[key];
    }, input);
  }

  console.log(`[SetVariableExecutor] Node ${node.id} — ${variableName} = ${JSON.stringify(resolvedValue)}`);

  return {
    output: {
      ...(input as object),
      [variableName]: resolvedValue,
      _variables: {
        ...((input as any)?._variables || {}),
        [variableName]: resolvedValue,
      },
      nodeId: node.id,
      timestamp: new Date().toISOString(),
    },
  };
};
