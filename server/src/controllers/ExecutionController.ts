import { Request, Response } from 'express';
import { workflowQueue, addNodeJob } from '../services/queue';
import { Workflow, WorkflowVersion, WorkflowExecution, sequelize } from '../models';
import { Op } from 'sequelize';

export const triggerExecution = async (req: Request, res: Response) => {
  const t = await sequelize.transaction();
  try {
    const { workflowId } = req.params;
    const { data } = req.body; // Trigger payload/context

    // 1. Fetch Workflow and its Active Version
    const workflow = await Workflow.findByPk(workflowId as string, {
      include: [{ model: WorkflowVersion, as: 'activeVersion' }],
      transaction: t,
    });

    if (!workflow || !workflow.activeVersion) {
      await t.rollback();
      res.status(404).json({ error: 'Workflow not found or has no active version' });
      return;
    }

    // 1.5 Enforce Singleton Execution
    // Check if there is already a RUNNING or PENDING execution for this version
    const existingExecution = await WorkflowExecution.findOne({
      where: {
        workflowVersionId: workflow.activeVersion.id,
        status: {
          [Op.or]: ['RUNNING', 'PENDING'],
        },
      },
      transaction: t,
    });

    if (existingExecution) {
      await t.rollback();
      res.status(409).json({ 
        error: 'Concurrent execution limit reached', 
        message: 'An execution is already running for this workflow version.',
        executionId: existingExecution.id 
      });
      return;
    }

    // 2. Create Execution Record
    const execution = await WorkflowExecution.create({
      workflowId: workflow.id,
      workflowVersionId: workflow.activeVersion.id,
      triggerType: 'MANUAL', // For now, assuming manual trigger via API
      status: 'PENDING',
      context: data || {},
    }, { transaction: t });

    // 3. Find Start Node and Push to Redis
    const definition = workflow.activeVersion.definition as any;
    const startNode = definition.nodes.find((n: any) => n.type === 'trigger');

    if (!startNode) {
        await t.rollback();
        res.status(400).json({ error: 'No trigger node found in workflow definition' });
        return;
    }

    await addNodeJob({
      executionId: execution.id,
      workflowVersionId: execution.workflowVersionId,
      nodeId: startNode.id,
      input: execution.context,
    }, {
      retryCount: startNode.executionPolicy?.retryCount,
      timeout: startNode.executionPolicy?.timeout,
    });
    console.log(`[Queue] Added start node ${startNode.id} for execution ${execution.id}`);

    await t.commit();

    res.status(201).json({ 
      message: 'Execution triggered successfully', 
      executionId: execution.id,
      status: 'PENDING' 
    });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: 'Failed to trigger execution', details: error });
  }
};

export const getExecutions = async (req: Request, res: Response) => {
  try {
    const { workflowId } = req.params;
    const executions = await WorkflowExecution.findAll({
      where: { workflowId: workflowId as string },
      order: [['createdAt', 'DESC']],
      limit: 20,
    });
    res.json(executions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch executions', details: error });
  }
};
