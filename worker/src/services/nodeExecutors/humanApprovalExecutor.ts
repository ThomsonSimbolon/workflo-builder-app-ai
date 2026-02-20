import { NodeData, ExecutorResult } from './types';

/**
 * Human Approval Executor
 * 
 * Pauses workflow execution and waits for manual approval.
 * Uses WAIT_EVENT systemAction with 'approval' event type.
 * 
 * Config:
 * {
 *   approver?: string,       // Who should approve (email, role)
 *   message?: string,        // Approval request message
 *   timeoutMs?: number,      // Max wait time (default: 86400000 = 24 hours)
 * }
 */
export const executeHumanApproval = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const { approver, message, timeoutMs } = config;

  console.log(`[HumanApprovalExecutor] Node ${node.id} — Requesting approval from: ${approver || 'any'}`);

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      approvalRequest: {
        approver: approver || 'any',
        message: message || 'Approval required to continue workflow execution',
        requestedAt: new Date().toISOString(),
        timeoutMs: timeoutMs || 86400000,
      },
      status: 'pending_approval',
      prevInput: input,
    },
    systemAction: {
      type: 'WAIT_EVENT',
      eventName: `approval:${node.id}`,
    },
  };
};
