import { NodeData, ExecutorResult } from './types';

/**
 * HTTP Request Executor
 * 
 * Performs a real HTTP request using Node.js native fetch.
 * 
 * Expected node.data.config shape:
 * {
 *   url: string,              // Required — target URL
 *   method: 'GET' | 'POST' | 'PUT' | 'DELETE',   // Default: GET
 *   headers?: Record<string, string>,
 *   body?: string | object,   // Stringified automatically for JSON
 *   timeout?: number,         // Request timeout in ms (default 30000)
 * }
 */
export const executeHttpRequest = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const url = config.url;
  const method = (config.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(config.headers || {}),
  };
  const timeoutMs = config.timeout || 30000;

  if (!url) {
    throw new Error(`[HttpRequestExecutor] Node ${node.id}: "url" is required in config`);
  }

  console.log(`[HttpRequestExecutor] Node ${node.id} — ${method} ${url}`);

  // Build fetch options
  const fetchOptions: RequestInit = {
    method,
    headers,
    signal: AbortSignal.timeout(timeoutMs),
  };

  // Attach body for non-GET requests
  if (method !== 'GET' && method !== 'HEAD' && config.body) {
    fetchOptions.body = typeof config.body === 'string'
      ? config.body
      : JSON.stringify(config.body);
  }

  const response = await fetch(url, fetchOptions);

  // Try to parse as JSON, fall back to text
  let responseData: any;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    responseData = await response.json();
  } else {
    responseData = await response.text();
  }

  if (!response.ok) {
    console.warn(`[HttpRequestExecutor] Node ${node.id} — HTTP ${response.status}`);
  }

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      statusCode: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      data: responseData,
      prevInput: input,
    },
  };
};
