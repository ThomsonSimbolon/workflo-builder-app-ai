import { z } from 'zod';
import { sanitizeString } from './sanitize';

// === AUTH SCHEMAS ===

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters')
    .transform(sanitizeString),
  email: z
    .string()
    .email('Invalid email format')
    .max(255, 'Email must be at most 255 characters')
    .transform((val) => val.toLowerCase().trim()),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password must be at most 128 characters'),
});

export const loginSchema = z.object({
  email: z
    .string()
    .email('Invalid email format')
    .transform((val) => val.toLowerCase().trim()),
  password: z
    .string()
    .min(1, 'Password is required'),
});

// === WORKFLOW SCHEMAS ===

export const createWorkflowSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(255, 'Name must be at most 255 characters')
    .transform(sanitizeString),
  description: z
    .string()
    .max(2000, 'Description must be at most 2000 characters')
    .optional()
    .transform((val) => val ? sanitizeString(val) : null),
});

export const updateWorkflowSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(255, 'Name must be at most 255 characters')
    .transform(sanitizeString)
    .optional(),
  description: z
    .string()
    .max(2000, 'Description must be at most 2000 characters')
    .optional()
    .transform((val) => val ? sanitizeString(val) : null),
});

// === WORKFLOW DEFINITION SCHEMAS ===

export const nodeDefinitionSchema = z.object({
  id: z.string().uuid('Invalid node ID format'),
  type: z.enum([
    'trigger', 'action', 'condition', 'delay', 'transform',
    'switch', 'iterator', 'error_handler', 'sub_workflow',
    'merge', 'parallel', 'webhook_response', 'filter',
    'aggregator', 'set_variable', 'wait_event', 'code',
    'notification', 'schedule_timer', 'approval', 'while_loop',
    'cache', 'rate_limiter'
  ]),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  data: z.object({
    label: z.string().max(255).optional(),
    config: z.record(z.string(), z.any()).optional(),
  }).passthrough(),
  executionPolicy: z.object({
    retryCount: z.number().min(0).max(10).optional(),
    timeout: z.number().min(1000).max(300000).optional(),
    continueOnError: z.boolean().optional(),
  }).optional(),
});

export const edgeDefinitionSchema = z.object({
  id: z.string().uuid('Invalid edge ID format'),
  source: z.string().uuid('Invalid source node ID'),
  target: z.string().uuid('Invalid target node ID'),
  sourceHandle: z.string().nullable().optional(),
  targetHandle: z.string().nullable().optional(),
});

export const workflowDefinitionSchema = z.object({
  nodes: z
    .array(nodeDefinitionSchema)
    .min(1, 'Workflow must have at least one node'),
  edges: z.array(edgeDefinitionSchema).optional(),
});

export const saveWorkflowVersionSchema = z.object({
  definition: workflowDefinitionSchema,
});

export const publishWorkflowSchema = z.object({
  // No body required for publish, but we validate the workflow exists
});

// === EXECUTION SCHEMAS ===

export const triggerExecutionSchema = z.object({
  data: z.record(z.string(), z.unknown()).optional(),
  triggerType: z.enum(['manual', 'webhook', 'schedule']).optional(),
});

export const cancelExecutionSchema = z.object({
  executionId: z.string().uuid('Invalid execution ID'),
});

// === ADMIN SCHEMAS ===

export const createUserSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters')
    .transform(sanitizeString),
  email: z
    .string()
    .email('Invalid email format')
    .max(255, 'Email must be at most 255 characters')
    .transform((val) => val.toLowerCase().trim()),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password must be at most 128 characters'),
  role: z.enum(['ADMIN', 'EDITOR', 'EXECUTOR', 'VIEWER']),
});

export const updateUserSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters')
    .transform(sanitizeString)
    .optional(),
  role: z.enum(['ADMIN', 'EDITOR', 'EXECUTOR', 'VIEWER']).optional(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// === EXPORT TYPES ===

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;
export type UpdateWorkflowInput = z.infer<typeof updateWorkflowSchema>;
export type WorkflowDefinition = z.infer<typeof workflowDefinitionSchema>;
export type SaveWorkflowVersionInput = z.infer<typeof saveWorkflowVersionSchema>;
export type TriggerExecutionInput = z.infer<typeof triggerExecutionSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
