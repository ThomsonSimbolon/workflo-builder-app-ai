export type WorkflowStatus = 'DRAFT' | 'ACTIVE' | 'DEPRECATED';

export type NodeParams = Record<string, unknown>;

export interface WorkflowNode {
  id: string;
  type: string; // 'trigger', 'action', 'condition', 'loop'
  position: { x: number; y: number };
  data: {
    label?: string;
    params?: NodeParams;
    // Transient UI state
    isRunning?: boolean;
    isError?: boolean;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  animated?: boolean;
}

export interface WorkflowVersion {
  id: string;
  workflowId: string;
  versionNumber: number;
  status: WorkflowStatus;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: string;
  publishedAt?: string;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  activeVersionId?: string;
  currentVersion?: WorkflowVersion; // The version currently being edited/viewed
  createdAt: string;
  updatedAt: string;
  // Admin fields
  executionsCount?: number;
  lastExecutedAt?: string;
  owner?: { id: string; name: string; email: string };
  activeVersion?: { versionNumber: number; status: WorkflowStatus };
}
