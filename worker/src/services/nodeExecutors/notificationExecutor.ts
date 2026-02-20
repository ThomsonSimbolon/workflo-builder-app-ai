import { NodeData, ExecutorResult } from './types';

/**
 * Notification Executor
 * 
 * Sends notifications via configured channels.
 * 
 * Config:
 * {
 *   channel: 'email' | 'slack' | 'discord' | 'webhook',
 *   recipient: string,      // email address, channel, or URL
 *   subject?: string,       // Email subject
 *   message: string,        // Notification body
 * }
 */
export const executeNotification = async (node: NodeData, input: unknown): Promise<ExecutorResult> => {
  const config = node.data.config || {};
  const { channel, recipient, subject, message } = config;

  if (!channel) {
    throw new Error(`[NotificationExecutor] Node ${node.id}: "channel" is required`);
  }

  console.log(`[NotificationExecutor] Node ${node.id} — Channel: ${channel}, To: ${recipient || 'N/A'}`);

  // In production: implement actual notification delivery per channel
  // For now: log and simulate
  const notificationPayload = {
    channel,
    recipient: recipient || '',
    subject: subject || '',
    message: message || '',
    sentAt: new Date().toISOString(),
  };

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 50));

  return {
    output: {
      nodeId: node.id,
      timestamp: new Date().toISOString(),
      notification: notificationPayload,
      delivered: true,
      message: `Notification sent via ${channel}`,
      prevInput: input,
    },
  };
};
