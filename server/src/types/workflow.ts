export interface ExecutionPolicy {
  retryCount?: number;
  timeoutMs?: number;
  errorStrategy?: 'FAIL' | 'CONTINUE' | 'RETRY';
}

export interface NodeData {
  label: string;
  [key: string]: any;
}

export interface NodeDefinition {
  id: string;
  type: string;
  data: NodeData;
  position?: { x: number; y: number };
  executionPolicy?: ExecutionPolicy;
}

export interface EdgeDefinition {
  id: string;
  source: string;
  target: string;
  type?: string;
  animated?: boolean;
}

export interface WorkflowDefinition {
  nodes: NodeDefinition[];
  edges: EdgeDefinition[];
}

export interface ValidationResult {
  valid: boolean;
  errors: {
    nodeId?: string;
    edgeId?: string;
    message: string;
  }[];
}
