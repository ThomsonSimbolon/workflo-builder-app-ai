import { Router, Request, Response } from 'express';
import { Workflow, WorkflowExecution, WorkflowVersion } from '../models';
import { workflowQueue } from '../services/queue';
import { getIO } from '../websocket/socket';

const router = Router();

/**
 * Public Webhook Receiver Endpoint
 * Endpoint: POST /api/v1/webhooks/:workflowId
 */
router.post('/:workflowId', async (req: Request, res: Response) => {
  try {
    const { workflowId } = req.params;

    const workflow = await Workflow.findByPk(workflowId as string, {
      include: [{ model: WorkflowVersion, as: 'activeVersion' }],
    });

    if (!workflow || !workflow.activeVersionId || !workflow.activeVersion) {
      res.status(404).json({
        success: false,
        error: { code: 'WORKFLOW_NOT_PUBLISHED', message: 'Active workflow not found or not published' },
      });
      return;
    }

    // Create Workflow Execution
    const execution = await WorkflowExecution.create({
      workflowId: workflow.id,
      workflowVersionId: workflow.activeVersionId,
      triggerType: 'WEBHOOK',
      status: 'PENDING',
      context: {
        body: req.body || {},
        headers: {
          'user-agent': req.headers['user-agent'],
          'content-type': req.headers['content-type'],
        },
        query: req.query || {},
        receivedAt: new Date().toISOString(),
      },
    });

    // Find the trigger node
    const definition = (workflow.activeVersion as any).definition;
    const triggerNode = definition?.nodes?.find((n: any) => n.type === 'trigger' || n.type === 'webhook');

    if (triggerNode) {
      await workflowQueue.add('execute-node', {
        executionId: execution.id,
        workflowVersionId: execution.workflowVersionId,
        nodeId: triggerNode.id,
        input: execution.context,
      });
    }

    // Emit live WebSocket notification if client listening
    try {
      const io = getIO();
      if (io) {
        io.to(`webhook:${workflowId}`).emit('webhook:received', {
          executionId: execution.id,
          payload: req.body,
          timestamp: new Date().toISOString(),
        });
      }
    } catch {}

    res.status(202).json({
      success: true,
      message: 'Webhook received and execution triggered successfully',
      executionId: execution.id,
      status: 'PENDING',
    });
  } catch (error: any) {
    console.error('Webhook trigger error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'WEBHOOK_FAILED', message: error.message || 'Failed to process webhook' },
    });
  }
});

export default router;
