import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { Request, Response } from 'express';
import Redis from 'ioredis';

// Redis client untuk rate limiting
let redisClient: Redis | null = null;

const getRedisClient = (): Redis | null => {
  if (redisClient) return redisClient;

  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

  try {
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: false,
      lazyConnect: true,
    });

    redisClient.on('error', (err) => {
      console.warn('Redis rate limit store unavailable:', err.message);
    });

    return redisClient;
  } catch {
    return null;
  }
};

// Handler untuk rate limit exceeded
const rateLimitHandler = (req: Request, res: Response) => {
  res.status(429).json({
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later',
      retryAfter: res.getHeader('Retry-After'),
    },
  });
};

// In-memory fallback store
const createInMemoryLimiter = (
  windowMs: number,
  max: number,
  message?: string
): RateLimitRequestHandler => {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitHandler,
    message: message || 'Too many requests',
    validate: { default: false },
    keyGenerator: (req: Request) => {
      // Use user ID if authenticated, otherwise IP
      return req.user?.id || req.ip || 'unknown';
    },
  });
};

// Create Redis store limiter
const createRedisLimiter = async (
  windowMs: number,
  max: number,
  keyPrefix: string
): Promise<RateLimitRequestHandler | null> => {
  const client = getRedisClient();

  if (!client) {
    console.warn(`Redis unavailable, using in-memory store for ${keyPrefix}`);
    return null;
  }

  try {
    const store = new RedisStore({
      sendCommand: (...args: string[]) => (client as any).call(...args) as Promise<number>,
      prefix: keyPrefix,
    });

    return rateLimit({
      windowMs,
      max,
      store,
      standardHeaders: true,
      legacyHeaders: false,
      handler: rateLimitHandler,
      validate: { default: false },
      keyGenerator: (req: Request) => {
        return req.user?.id || req.ip || 'unknown';
      },
    });
  } catch (err) {
    console.warn(`Failed to create Redis store for ${keyPrefix}:`, err);
    return null;
  }
};

// === RATE LIMITERS ===

// 1. Auth Rate Limiter - Strict untuk prevent brute force
// 5 attempts per minute per IP
export const authLimiter = createInMemoryLimiter(
  60 * 1000, // 1 minute
  5,
  'Too many authentication attempts'
);

// 2. Login specific - even stricter
// 3 attempts per minute per IP
export const loginLimiter = createInMemoryLimiter(
  60 * 1000,
  3,
  'Too many login attempts'
);

// 3. API General Rate Limiter
// 100 requests per minute per user/IP
export const apiLimiter = createInMemoryLimiter(
  60 * 1000,
  100,
  'API rate limit exceeded'
);

// 4. Execution Rate Limiter
// 10 executions per minute per workflow per user
export const executionLimiter = createInMemoryLimiter(
  60 * 1000,
  10,
  'Execution rate limit exceeded'
);

// 5. Admin Rate Limiter
// 50 requests per minute per user
export const adminLimiter = createInMemoryLimiter(
  60 * 1000,
  50,
  'Admin API rate limit exceeded'
);

// 6. Search/Query Rate Limiter (more lenient for heavy queries)
// 30 requests per minute per user
export const searchLimiter = createInMemoryLimiter(
  60 * 1000,
  30,
  'Search rate limit exceeded'
);

// === HELPER: Create custom limiter ===
export const createRateLimiter = (
  windowMs: number,
  max: number,
  keyPrefix: string = 'rl'
): RateLimitRequestHandler => {
  return createInMemoryLimiter(windowMs, max);
};

// === SKIP RATE LIMIT FOR CERTAIN CONDITIONS ===
export const skipRateLimit = (req: Request): boolean => {
  // Skip rate limiting for health checks
  if (req.path === '/health' || req.path === '/api/test-json') {
    return true;
  }
  return false;
};

// === RATE LIMIT OPTIONS ===
export interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
  keyPrefix?: string;
}

export const RATE_LIMIT_CONFIGS = {
  AUTH: { windowMs: 60 * 1000, max: 5 },
  LOGIN: { windowMs: 60 * 1000, max: 3 },
  API: { windowMs: 60 * 1000, max: 100 },
  EXECUTION: { windowMs: 60 * 1000, max: 10 },
  ADMIN: { windowMs: 60 * 1000, max: 50 },
  SEARCH: { windowMs: 60 * 1000, max: 30 },
};
