/**
 * Sanitization utilities for user input
 * All user inputs should be sanitized before processing
 */

// HTML tag stripper
const HTML_TAG_REGEX = /<[^>]*>/g;

// Multiple whitespace normalizer
const MULTIPLE_WHITESPACE_REGEX = /\s+/g;

// Control characters remover
const CONTROL_CHARS_REGEX = /[\x00-\x1F\x7F]/g;

// Potentially dangerous patterns
const DANGEROUS_PATTERNS = [
  { pattern: /javascript:/gi, replacement: '' },
  { pattern: /on\w+=/gi, replacement: '' }, // Event handlers like onclick=
  { pattern: /data:/gi, replacement: '' },
  { pattern: /vbscript:/gi, replacement: '' },
];

/**
 * Sanitize a string by removing dangerous content
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') return '';

  let sanitized = input;

  // Remove control characters
  sanitized = sanitized.replace(CONTROL_CHARS_REGEX, '');

  // Remove HTML tags
  sanitized = sanitized.replace(HTML_TAG_REGEX, '');

  // Remove dangerous patterns
  for (const { pattern, replacement } of DANGEROUS_PATTERNS) {
    sanitized = sanitized.replace(pattern, replacement);
  }

  // Trim and normalize whitespace
  sanitized = sanitized.trim().replace(MULTIPLE_WHITESPACE_REGEX, ' ');

  return sanitized;
}

/**
 * Sanitize an object by recursively sanitizing all string values
 */
export function sanitizeObject<T extends Record<string, any>>(
  obj: T,
  maxDepth: number = 10
): T {
  if (maxDepth <= 0) return obj;

  const sanitized: Record<string, any> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      sanitized[key] = sanitizeObject(value, maxDepth - 1);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((item) => {
        if (typeof item === 'string') {
          return sanitizeString(item);
        } else if (typeof item === 'object' && item !== null) {
          return sanitizeObject(item, maxDepth - 1);
        }
        return item;
      });
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized as T;
}

/**
 * Validate that a string is a valid UUID v4
 */
export function isValidUUID(value: string): boolean {
  const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return UUID_REGEX.test(value);
}

/**
 * Validate that a string is a safe filename
 */
export function isSafeFilename(filename: string): boolean {
  // Only allow alphanumeric, underscore, dash, dot
  const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9_\-\.]+$/;
  // No path traversal
  const NO_PATH_TRAVERSAL_REGEX = /^(?!\.\.)/;

  return (
    SAFE_FILENAME_REGEX.test(filename) &&
    NO_PATH_TRAVERSAL_REGEX.test(filename) &&
    filename.length <= 255
  );
}

/**
 * Escape special regex characters in a string
 */
export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validate string length with optional trimming check
 */
export function validateLength(
  input: string,
  min: number,
  max: number,
  trimFirst: boolean = false
): boolean {
  const str = trimFirst ? input.trim() : input;
  return str.length >= min && str.length <= max;
}

/**
 * Check if string contains only allowed characters (whitelist)
 */
export function isAlphanumericOnly(input: string): boolean {
  return /^[a-zA-Z0-9]+$/.test(input);
}

/**
 * Check if string is a valid email format (basic validation)
 */
export function isValidEmailFormat(input: string): boolean {
  // Basic email regex - more strict validation should use Zod
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return EMAIL_REGEX.test(input);
}

/**
 * Sanitize and validate workflow definition to prevent injection
 */
export function sanitizeWorkflowDefinition(definition: any): any {
  if (!definition || typeof definition !== 'object') {
    return null;
  }

  // Validate structure
  if (!Array.isArray(definition.nodes)) {
    return null;
  }

  // Sanitize each node
  const sanitizedNodes = definition.nodes.map((node: any) => {
    if (!node || typeof node !== 'object') return null;

    return {
      id: isValidUUID(node.id) ? node.id : null,
      type: typeof node.type === 'string' ? node.type : null,
      position: {
        x: typeof node.position?.x === 'number' ? node.position.x : 0,
        y: typeof node.position?.y === 'number' ? node.position.y : 0,
      },
      data: sanitizeObject(node.data || {}),
    };
  }).filter(Boolean);

  // Sanitize edges
  const sanitizedEdges = (definition.edges || []).map((edge: any) => {
    if (!edge || typeof edge !== 'object') return null;

    return {
      id: isValidUUID(edge.id) ? edge.id : null,
      source: isValidUUID(edge.source) ? edge.source : null,
      target: isValidUUID(edge.target) ? edge.target : null,
      sourceHandle: edge.sourceHandle || null,
      targetHandle: edge.targetHandle || null,
    };
  }).filter((e: any) => e.id && e.source && e.target);

  return {
    nodes: sanitizedNodes,
    edges: sanitizedEdges,
  };
}

/**
 * Sanitize error messages before sending to client
 */
export function sanitizeErrorMessage(error: any): string {
  if (typeof error === 'string') {
    return sanitizeString(error);
  }

  if (error?.message) {
    return sanitizeString(error.message);
  }

  return 'An error occurred';
}

/**
 * Create a sanitized error response (no internal details)
 */
export function createSafeErrorResponse(error: any, isDevelopment: boolean = false) {
  if (isDevelopment) {
    return {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: sanitizeErrorMessage(error),
        stack: error?.stack,
      },
    };
  }

  return {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An internal error occurred',
    },
  };
}
