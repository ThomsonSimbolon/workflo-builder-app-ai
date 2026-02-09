import { Worker } from 'bullmq';
import { config } from './config';
import { processWorkflowJob } from './jobs/workflowWorker';
import { connectRedis } from './services/pubsub';

console.log('Starting Workflow Worker...');

// Connect to Redis Pub/Sub
connectRedis().then(() => {
  console.log('Redis Pub/Sub connected in Worker');
});

const worker = new Worker(config.queueName, processWorkflowJob, {
  connection: {
    host: config.redis.host,
    port: config.redis.port,
  },
  concurrency: 5, // Process 5 workflows in parallel per worker instance
});

worker.on('completed', (job) => {
  console.log(`[Job ${job.id}] Completed successfully`);
});

worker.on('failed', (job, err) => {
  console.error(`[Job ${job?.id}] Failed: ${err.message}`);
});

console.log(`Worker listening on queue: ${config.queueName}`);
