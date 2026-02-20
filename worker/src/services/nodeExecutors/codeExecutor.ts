import { NodeData, ExecutorResult } from './types';

/**
 * Code Executor
 * 
 * Executes custom JavaScript code in a sandboxed environment.
 * The user's code receives `input` and must return an object.
 * 
 * Config:
 * {
 *   language: 'javascript',
 *   code: string,           // The user-written code
 * }
 * 
 * Security:
 * - Uses Function constructor (NOT eval) for slight isolation
 * - In production, use vm2 or isolated-vm for real sandboxing
 */
export const executeCode = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const code = config.code || 'return input;';

  if (!code.trim()) {
    return {
      output: {
        nodeId: node.id,
        timestamp: new Date().toISOString(),
        result: input,
        prevInput: input,
      },
    };
  }

  console.log(`[CodeExecutor] Node ${node.id} — Executing custom code (${code.length} chars)`);

  try {
    // Create a function with 'input' as parameter
    // The code should use 'return' to provide output
    const fn = new Function('input', code);
    const result = await Promise.resolve(fn(input));

    return {
      output: {
        nodeId: node.id,
        timestamp: new Date().toISOString(),
        result: result !== undefined ? result : null,
        prevInput: input,
      },
    };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    throw new Error(`[CodeExecutor] Node ${node.id}: Code execution failed — ${errMsg}`);
  }
};
