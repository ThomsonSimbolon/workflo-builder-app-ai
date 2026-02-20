import { NodeData, ExecutorResult } from './types';

/**
 * Cache Executor
 * 
 * Simulates cache get/set/delete operations.
 * In production, this would connect to Redis or similar.
 * 
 * Config:
 * {
 *   operation: 'get' | 'set' | 'delete',
 *   key: string,
 *   value?: any,              // Required for 'set'
 *   ttl?: number,             // Time-to-live in seconds (default: 300)
 * }
 */

// In-memory cache store (for dev/testing — replace with Redis in production)
const memoryCache = new Map<string, { value: any; expiresAt: number }>();

export const executeCache = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const { operation, key, value, ttl } = config;

  if (!key) {
    throw new Error(`[CacheExecutor] Node ${node.id}: "key" is required`);
  }

  const cacheTtl = (ttl || 300) * 1000; // Convert to ms

  console.log(`[CacheExecutor] Node ${node.id} — ${(operation || 'get').toUpperCase()} key: "${key}"`);

  switch (operation || 'get') {
    case 'set': {
      const resolvedValue = value !== undefined ? value : input;
      memoryCache.set(key, {
        value: resolvedValue,
        expiresAt: Date.now() + cacheTtl,
      });
      return {
        output: {
          nodeId: node.id,
          timestamp: new Date().toISOString(),
          operation: 'set',
          key,
          cached: true,
          ttl: ttl || 300,
          prevInput: input,
        },
      };
    }

    case 'delete': {
      const existed = memoryCache.delete(key);
      return {
        output: {
          nodeId: node.id,
          timestamp: new Date().toISOString(),
          operation: 'delete',
          key,
          deleted: existed,
          prevInput: input,
        },
      };
    }

    case 'get':
    default: {
      const entry = memoryCache.get(key);
      const hit = entry && entry.expiresAt > Date.now();

      if (hit) {
        return {
          output: {
            nodeId: node.id,
            timestamp: new Date().toISOString(),
            operation: 'get',
            key,
            hit: true,
            value: entry!.value,
            prevInput: input,
          },
        };
      }

      // Cache miss — clean up expired entry
      if (entry) memoryCache.delete(key);

      return {
        output: {
          nodeId: node.id,
          timestamp: new Date().toISOString(),
          operation: 'get',
          key,
          hit: false,
          value: null,
          prevInput: input,
        },
      };
    }
  }
};
