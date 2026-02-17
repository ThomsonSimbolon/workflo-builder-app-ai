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

export interface NodeJobOptions {
  retryCount?: number;
  timeout?: number; // in milliseconds
  delay?: number; // in milliseconds
}

export const addNodeJob = async (data: NodeJobData, options?: NodeJobOptions) => {
  const jobOptions = {
    attempts: (options?.retryCount || 0) + 1, // BullMQ attempts = retries + 1 (initial run)
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: true,
    removeOnFail: false, // Keep failed jobs for inspection
  };

  if (options?.timeout) {
     // @ts-ignore
    jobOptions.timeout = options.timeout; 
  }
  
  if (options?.delay) {
    // @ts-ignore
    jobOptions.delay = options.delay;
  }

  await workflowQueue.add('execute-node', data, jobOptions);
};
