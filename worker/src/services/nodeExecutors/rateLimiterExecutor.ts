import { NodeData, ExecutorResult } from './types';

/**
 * Rate Limiter Executor
 * 
 * Implements a simple token-bucket rate limiter.
 * Throttles execution if the rate limit is exceeded.
 * 
 * Config:
 * {
 *   maxRequests: number,     // Max requests per window (default: 10)
 *   windowMs: number,        // Window duration in ms (default: 1000)
 * }
 */

// In-memory token bucket (per node instance)
const buckets = new Map<string, { tokens: number; lastRefill: number }>();

export const executeRateLimiter = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const maxRequests = config.maxRequests || 10;
  const windowMs = config.windowMs || 1000;

  const bucketKey = `ratelimit:${node.id}`;
  const now = Date.now();

  // Get or create bucket
  let bucket = buckets.get(bucketKey);
  if (!bucket) {
    bucket = { tokens: maxRequests, lastRefill: now };
    buckets.set(bucketKey, bucket);
  }

  // Refill tokens based on elapsed time
  const elapsed = now - bucket.lastRefill;
  const refillAmount = Math.floor(elapsed / windowMs) * maxRequests;
  if (refillAmount > 0) {
    bucket.tokens = Math.min(maxRequests, bucket.tokens + refillAmount);
    bucket.lastRefill = now;
  }

  if (bucket.tokens > 0) {
    // Allow through
    bucket.tokens -= 1;
    console.log(`[RateLimiterExecutor] Node ${node.id} — Allowed (${bucket.tokens}/${maxRequests} tokens remaining)`);

    return {
      output: {
        nodeId: node.id,
        timestamp: new Date().toISOString(),
        allowed: true,
        tokensRemaining: bucket.tokens,
        maxRequests,
        windowMs,
        prevInput: input,
      },
    };
  }

  // Rate limited — add a small delay before passing through
  const waitMs = windowMs - elapsed;
  console.log(`[RateLimiterExecutor] Node ${node.id} — Rate limited, waiting ${waitMs}ms`);

  await new Promise((resolve) => setTimeout(resolve, Math.max(waitMs, 100)));

  // After waiting, refill and allow
  bucket.tokens = maxRequests - 1;
  bucket.lastRefill = Date.now();

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      allowed: true,
      throttled: true,
      waitedMs: waitMs,
      tokensRemaining: bucket.tokens,
      maxRequests,
      windowMs,
      prevInput: input,
    },
  };
};
