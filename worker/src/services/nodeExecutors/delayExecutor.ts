import { NodeData, ExecutorResult } from './types';
import { addNodeJob } from '../queue';

/**
 * Delay Executor
 * 
 * Waits for a configurable duration.
 * 
 * STRATEGY: 
 * - Calculate delay
 * - If > threshold (e.g. 5s), push a NEW job to queue with delay option.
 * - Return special status to engine?
 * - actually, if we push a new job, we just stop current execution flow.
 * 
 * CHALLENGE: 
 * The current recursive engine expects a result to continue immediately.
 * If we stop, we need to signal "Don't continue yet".
 * 
 * SOLUTION:
 * - If simple small delay: await setTimeout.
 * - If large delay: 
 *   - Check if input has `_delayed = true` flag.
 *   - If NOT: 
 *      - Re-queue THIS node with delay.
 *      - Return { output: null, branch: 'STALLED' } or similar signal.
 *   - If YES:
 *      - Pass through.
 */
export const executeDelay = async (node: NodeData, input: any): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const delayMs = Math.min(Math.max(config.delayMs || 1000, 100), 86400000); // Max 24h

  // check for resumption flag
  if (input && input._resume_after_delay) {
    console.log(`[DelayExecutor] Node ${node.id} — Resuming after delay.`);
    // Clean up internal flag before passing to next node
    const cleanOutput = { ...input };
    delete cleanOutput._resume_after_delay;
    
    return {
      output: cleanOutput
    };
  }

  // Short delay (<= 2s): just block thread (simple)
  if (delayMs <= 2000) {
      await new Promise(r => setTimeout(r, delayMs));
      return { output: input };
  }

  // Long delay: Re-queue
  console.log(`[DelayExecutor] Node ${node.id} — Re-queuing with delay ${delayMs}ms`);
  
  // We need to signal the engine to STOP processing this path, 
  // because the job we just added will pick it up later.
  
  // BUT: We don't have access to the queue inside the executor normally?
  // We imported addNodeJob. We need executionId etc. 
  // *Critique*: The Executor signature `(node, input)` lacks executionId context. 
  // *Correction*: We need to pass context or update signature.
  // For now, let's assume we update signature in `types.ts` OR pass it in input?
  // Input usually comes from previous node.
  // 
  // ALTERNATIVE: Return a special "System Instruction" result that the Engine handles?
  // e.g. status: 'SUSPEND', resumeAfter: 5000.
  
  return {
    output: input,
    systemAction: {
        type: 'DELAY',
        delayMs: delayMs
    }
  };
};
