import { Request, Response, NextFunction } from 'express';

/**
 * Custom error class with status code and error code
 */
export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public isOperational: boolean;
  public details?: any;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR',
    details?: any
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Common error types
 */
export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded') {
    super(message, 429, 'RATE_LIMIT_EXCEEDED');
  }
}

/**
 * Check if error is an operational error (expected)
 */
export const isOperationalError = (error: Error): boolean => {
  if (error instanceof AppError) {
    return error.isOperational;
  }
  return false;
};

/**
 * Standard error response format
 */
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

/**
 * Create error response object
 */
const createErrorResponse = (
  code: string,
  message: string,
  details?: any,
  includeStack: boolean = false,
  error?: Error
): ErrorResponse => {
  const response: ErrorResponse = {
    success: false,
    error: {
      code,
      message,
    },
  };

  if (details) {
    response.error.details = details;
  }

  return response;
};

/**
 * Development mode flag
 */
const isDevelopment = process.env.NODE_ENV !== 'production';

/**
 * Global error handler middleware
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log error
  console.error('Error:', {
    message: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
    userId: req.user?.id,
    timestamp: new Date().toISOString(),
  });

  // Handle known operational errors
  if (error instanceof AppError) {
    res.status(error.statusCode).json(
      createErrorResponse(
        error.code,
        error.message,
        error.details
      )
    );
    return;
  }

  // Handle Sequelize errors
  if (error.name === 'SequelizeValidationError') {
    res.status(400).json(
      createErrorResponse(
        'VALIDATION_ERROR',
        'Database validation failed',
        (error as any).errors?.map((e: any) => ({
          field: e.path,
          message: e.message,
        }))
      )
    );
    return;
  }

  if (error.name === 'SequelizeUniqueConstraintError') {
    res.status(409).json(
      createErrorResponse(
        'CONFLICT',
        'A record with this value already exists'
      )
    );
    return;
  }

  if (error.name === 'SequelizeForeignKeyConstraintError') {
    res.status(400).json(
      createErrorResponse(
        'INVALID_REFERENCE',
        'Referenced record does not exist'
      )
    );
    return;
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError') {
    res.status(401).json(
      createErrorResponse(
        'INVALID_TOKEN',
        'Invalid authentication token'
      )
    );
    return;
  }

  if (error.name === 'TokenExpiredError') {
    res.status(401).json(
      createErrorResponse(
        'TOKEN_EXPIRED',
        'Authentication token has expired'
      )
    );
    return;
  }

  // Handle syntax errors (malformed JSON)
  if (error instanceof SyntaxError && (error as any).type === 'entity.parse.failed') {
    res.status(400).json(
      createErrorResponse(
        'INVALID_JSON',
        'Invalid JSON in request body'
      )
    );
    return;
  }

  // Unknown/unexpected errors
  console.error('Unexpected error:', error);

  res.status(500).json(
    createErrorResponse(
      'INTERNAL_ERROR',
      isDevelopment ? error.message : 'An internal error occurred'
    )
  );
};

/**
 * Not found handler (catch-all for undefined routes)
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json(
    createErrorResponse(
      'NOT_FOUND',
      `Route ${req.method} ${req.path} not found`
    )
  );
};

/**
 * Async handler wrapper to catch async errors
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Validation helper to throw validation errors
 */
export const validate = (condition: boolean, message: string, details?: any): void => {
  if (!condition) {
    throw new ValidationError(message, details);
  }
};

/**
 * Not found helper
 */
export const notFound = (resource: string = 'Resource'): never => {
  throw new NotFoundError(resource);
};

/**
 * Assert helper for authorization
 */
export const assertAuthorized = (condition: boolean, message?: string): void => {
  if (!condition) {
    throw new ForbiddenError(message);
  }
};

/**
 * Assert authentication helper
 */
export const assertAuthenticated = (user: any, message?: string): void => {
  if (!user) {
    throw new UnauthorizedError(message);
  }
};
