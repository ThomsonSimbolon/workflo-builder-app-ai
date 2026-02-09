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

  try {
    await executeNode(executionId, workflowVersionId, nodeId, input);
  } catch (error: any) {
    if (error instanceof Error) {
        console.error(`[Job ${job.id}] Error executing node:`, error.message);
    } else {
        console.error(`[Job ${job.id}] Error executing node:`, error);
    }
    throw error; // Let BullMQ handle retries
  }
};
