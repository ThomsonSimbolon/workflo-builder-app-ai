import { Queue } from 'bullmq';
import { config } from '../config';

// Reusing the same Redis connection config
const connection = {
  host: config.redis.host,
  port: config.redis.port,
};

export const workflowQueue = new Queue('workflow-execution-queue', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});

export interface NodeJobData {
  executionId: string;
  workflowVersionId: string;
  nodeId: string;
  input: any;
}

export const addNodeJob = async (data: NodeJobData) => {
  await workflowQueue.add('execute-node', data);
};
