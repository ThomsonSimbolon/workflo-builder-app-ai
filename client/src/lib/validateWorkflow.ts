import { Node, Edge } from 'reactflow';

export interface ValidationError {
  nodeId: string;
  nodeLabel: string;
  nodeType: string;
  severity: 'error' | 'warning';
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

/**
 * Required config fields per node type.
 * key = node type, value = array of required config field names
 */
const requiredConfigs: Record<string, string[]> = {
  trigger: [],
  action: ['url'],
  condition: ['field', 'operator'],
  delay: ['delayMs'],
  switch: ['expression'],
  transform: ['mode'],
  iterator: ['itemsPath'],
  error_handler: ['strategy'],
  sub_workflow: ['workflowId'],
  merge: [],
  parallel: [],
  webhook_response: [],
  filter: ['field', 'operator'],
  aggregator: [],
  set_variable: ['variableName'],
  wait_event: ['eventName'],
  code: ['code'],
  notification: ['channel'],
  schedule_timer: [],
  approval: [],
  while_loop: ['field', 'operator'],
  cache: ['key'],
  rate_limiter: [],
};

function validateNodeConfig(node: Node): ValidationError[] {
  const errors: ValidationError[] = [];
  const nodeType = node.type || 'unknown';
  const nodeLabel = node.data?.label || nodeType;
  const config = node.data?.config || {};
  const required = requiredConfigs[nodeType];

  if (!required) return errors;

  for (const field of required) {
    const value = config[field];
    if (value === undefined || value === null || value === '') {
      errors.push({
        nodeId: node.id,
        nodeLabel,
        nodeType,
        severity: 'error',
        message: `Missing required field "${field}"`,
      });
    }
  }

  return errors;
}

function validateGraph(nodes: Node[], edges: Edge[]): ValidationError[] {
  const errors: ValidationError[] = [];

  // 1. Must have at least one trigger node
  const triggers = nodes.filter((n) => n.type === 'trigger');
  if (triggers.length === 0) {
    errors.push({
      nodeId: '__graph__',
      nodeLabel: 'Workflow',
      nodeType: 'graph',
      severity: 'error',
      message: 'Workflow must have at least one Trigger node',
    });
  }

  // 2. Disconnected nodes (no edges in or out, except triggers which only need out)
  const connectedIds = new Set<string>();
  edges.forEach((e) => {
    connectedIds.add(e.source);
    connectedIds.add(e.target);
  });

  for (const node of nodes) {
    if (node.type === 'trigger') {
      // Triggers only need outgoing
      const hasOut = edges.some((e) => e.source === node.id);
      if (!hasOut) {
        errors.push({
          nodeId: node.id,
          nodeLabel: node.data?.label || 'Trigger',
          nodeType: node.type,
          severity: 'warning',
          message: 'Trigger is not connected to any node',
        });
      }
    } else if (!connectedIds.has(node.id)) {
      errors.push({
        nodeId: node.id,
        nodeLabel: node.data?.label || node.type || 'Unknown',
        nodeType: node.type || 'unknown',
        severity: 'warning',
        message: 'Node is disconnected from the workflow',
      });
    }
  }

  return errors;
}

/**
 * Validates the entire workflow before execution.
 * Returns a ValidationResult with errors (blocking) and warnings (non-blocking).
 */
export function validateWorkflow(nodes: Node[], edges: Edge[]): ValidationResult {
  const allIssues: ValidationError[] = [];

  // Graph-level validation
  allIssues.push(...validateGraph(nodes, edges));

  // Per-node config validation
  for (const node of nodes) {
    allIssues.push(...validateNodeConfig(node));
  }

  const errors = allIssues.filter((e) => e.severity === 'error');
  const warnings = allIssues.filter((e) => e.severity === 'warning');

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
