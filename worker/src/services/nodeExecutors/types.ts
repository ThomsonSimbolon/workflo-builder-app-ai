/**
 * Shared types for all node executors.
 */

export interface ExecutorResult {
  /** Data passed to subsequent nodes as their input */
  output: Record<string, any>;
  /** 
   * For condition nodes: which branch to follow ('true' | 'false').
   * For non-condition nodes this is undefined and ALL outgoing edges are followed.
   */
  branch?: 'true' | 'false';
   /**
   * Instructions for the engine (Control Flow)
   */
   systemAction?: {
      type: 'DELAY' | 'SPAWN_ITERATOR' | 'SPAWN_PARALLEL' | 'WAIT_MERGE' | 'WAIT_EVENT' | 'LOOP';
      delayMs?: number;
      items?: any[];
      branches?: string[];
      eventName?: string;
      loopBack?: boolean;
    };
}

export interface NodeData {
  id: string;
  type: string;
  data: {
    label: string;
    actionType?: string;
    config?: Record<string, any>;
    [key: string]: any;
  };
  executionPolicy?: {
    retryCount?: number;
    timeout?: number;
    errorStrategy?: 'FAIL' | 'CONTINUE';
  };
}

/** Signature every executor must implement */
export type NodeExecutor = (node: NodeData, input: unknown) => Promise<ExecutorResult>;
