import { Job } from 'bullmq';
import { executeNode } from '../services/execution';

interface WorkflowJobData {
  executionId: string;
  workflowVersionId: string;
  nodeId: string;
  input: any;
}

export const processWorkflowJob = async (job: Job<WorkflowJobData>) => {
  const { executionId, workflowVersionId, nodeId, input } = job.data;
  console.log(`[Job ${job.id}] Processing node ${nodeId} for execution ${executionId}`);

  // Calculate if this is the last attempt
  // BullMQ: job.attemptsMade starts at 0. job.opts.attempts default is 1 (or whatever we set).
  // If defined attempts = 3. 
  // 1st run: attemptsMade = 0.
  // 2nd run: attemptsMade = 1.
  // 3rd run: attemptsMade = 2. (Last attempt)
  const maxAttempts = job.opts.attempts || 1;
  const isLastAttempt = job.attemptsMade >= maxAttempts - 1;

  try {
    await executeNode(executionId, workflowVersionId, nodeId, input, isLastAttempt);
  } catch (error: any) {
    if (error instanceof Error) {
        console.error(`[Job ${job.id}] Error executing node:`, error.message);
    } else {
        console.error(`[Job ${job.id}] Error executing node:`, error);
    }
    throw error; // Let BullMQ handle retries
  }
};
