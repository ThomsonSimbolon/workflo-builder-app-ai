import { NodeData, ExecutorResult } from './types';
import { get } from 'lodash';

/**
 * Switch Executor
 * 
 * Routes execution to one of multiple branches based on a value or expression.
 * 
 * Config:
 * {
 *   expression: 'data.status',
 *   cases: [
 *     { value: 'active', branchId: 'handle-id-1' },
 *     { value: 'inactive', branchId: 'handle-id-2' }
 *   ],
 *   defaultBranchId: 'handle-id-default'
 * }
 */
export const executeSwitch = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const expressionPath = config.expression;
  const cases = Array.isArray(config.cases) ? config.cases : [];
  const defaultBranchId = config.defaultBranchId;

  // 1. Resolve value
  const valueToMatch = expressionPath ? get(input, expressionPath) : undefined;
  
  console.log(`[SwitchExecutor] Node ${node.id} — Switching on "${expressionPath}" = ${valueToMatch}`);

  // 2. Find matching case
  let matchedCase = cases.find((c: any) => {
      // Loose equality to match execution engine's typical behavior ( "1" == 1 )
      return c.value == valueToMatch;
  });

  let targetBranch = matchedCase ? matchedCase.branchId : defaultBranchId;

  console.log(`[SwitchExecutor] Match: ${matchedCase ? 'YES' : 'NO'}, Going to branch: ${targetBranch}`);

  return {
    output: {
      ...input as object,
      _switchMatch: {
        value: valueToMatch,
        case: matchedCase ? matchedCase.value : 'default'
      }
    },
    branch: targetBranch // Engine will use this to filter outgoing connections
  };
};
