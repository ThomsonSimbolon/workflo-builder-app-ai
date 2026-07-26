import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { sanitizeObject, isValidUUID } from '../utils/sanitize';

/**
 * Options for validate middleware
 */
interface ValidateOptions {
  body?: ZodSchema;
  params?: ZodSchema;
  query?: ZodSchema;
  sanitized?: boolean; // Whether to sanitize the input
}

/**
 * Validation error formatter
 */
function formatZodError(error: ZodError): { field: string; message: string }[] {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

/**
 * Create validation middleware
 */
export function validate(options: ValidateOptions) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate body
      if (options.body) {
        const bodyResult = options.body.safeParse(req.body);
        if (!bodyResult.success) {
          res.status(400).json({
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid request body',
              details: formatZodError(bodyResult.error),
            },
          });
          return;
        }
        const data = bodyResult.data as Record<string, unknown>;
        req.body = options.sanitized
          ? sanitizeObject(data)
          : data;
      }

      // Validate params
      if (options.params) {
        const paramsResult = options.params.safeParse(req.params);
        if (!paramsResult.success) {
          res.status(400).json({
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid URL parameters',
              details: formatZodError(paramsResult.error),
            },
          });
          return;
        }
        req.params = paramsResult.data as Record<string, string>;
      }

      // Validate query
      if (options.query) {
        const queryResult = options.query.safeParse(req.query);
        if (!queryResult.success) {
          res.status(400).json({
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid query parameters',
              details: formatZodError(queryResult.error),
            },
          });
          return;
        }
        req.query = queryResult.data as Record<string, string>;
      }

      next();
    } catch (error) {
      console.error('Validation middleware error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation processing error',
        },
      });
    }
  };
}

/**
 * Validate UUID in params
 */
export function validateUUID(paramName: string = 'id') {
  return (req: Request, res: Response, next: NextFunction) => {
    const id = req.params[paramName] as string | undefined;

    if (!id || !isValidUUID(id)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: `Invalid ${paramName} format`,
        },
      });
      return;
    }

    next();
  };
}

/**
 * Sanitize all string inputs in body
 */
export function sanitizeBody(req: Request, res: Response, next: NextFunction) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  next();
}

/**
 * Content-Type validator
 */
export function requireJSON(req: Request, res: Response, next: NextFunction) {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    const contentType = req.headers['content-type'];

    if (!contentType || !contentType.includes('application/json')) {
      res.status(415).json({
        success: false,
        error: {
          code: 'UNSUPPORTED_MEDIA_TYPE',
          message: 'Content-Type must be application/json',
        },
      });
      return;
    }
  }
  next();
}

/**
 * Validate workflow definition structure
 */
export function validateWorkflowDefinition(req: Request, res: Response, next: NextFunction) {
  const { definition } = req.body;

  if (!definition) {
    res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_DEFINITION',
        message: 'Workflow definition is required',
      },
    });
    return;
  }

  if (!definition.nodes || !Array.isArray(definition.nodes)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_DEFINITION',
        message: 'Definition must contain nodes array',
      },
    });
    return;
  }

  // Check node count limit
  if (definition.nodes.length > 500) {
    res.status(400).json({
      success: false,
      error: {
        code: 'TOO_MANY_NODES',
        message: 'Workflow cannot have more than 500 nodes',
      },
    });
    return;
  }

  // Check edge count limit
  if (definition.edges && definition.edges.length > 1000) {
    res.status(400).json({
      success: false,
      error: {
        code: 'TOO_MANY_EDGES',
        message: 'Workflow cannot have more than 1000 edges',
      },
    });
    return;
  }

  next();
}
