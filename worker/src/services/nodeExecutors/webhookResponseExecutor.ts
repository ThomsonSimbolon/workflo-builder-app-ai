import { NodeData, ExecutorResult } from './types';

/**
 * Webhook Response Executor
 * 
 * Prepares an HTTP response to send back to the original webhook caller.
 * 
 * Config:
 * {
 *   statusCode: number,     // HTTP status code (default: 200)
 *   body?: any,             // Response body (JSON)
 *   headers?: Record<string, string>,
 * }
 */
export const executeWebhookResponse = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const statusCode = config.statusCode || 200;
  const body = config.body || { success: true };
  const headers = config.headers || { 'Content-Type': 'application/json' };

  console.log(`[WebhookResponseExecutor] Node ${node.id} — Responding with HTTP ${statusCode}`);

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      response: {
        statusCode,
        headers,
        body: typeof body === 'string' ? body : body,
      },
      prevInput: input,
    },
  };
};
