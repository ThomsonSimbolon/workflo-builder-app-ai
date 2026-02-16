import { Request, Response } from 'express';
import { Workflow, WorkflowVersion, User, sequelize, AuditLog, WorkflowExecution } from '../models';
import { Op } from 'sequelize';
import { WorkflowDefinition, ValidationResult } from '../types/workflow';

// Helper to create initial draft
const createInitialVersion = async (workflowId: string, transaction: any) => {
  return await WorkflowVersion.create({
    workflowId,
    versionNumber: 1,
    status: 'DRAFT',
    definition: { nodes: [], edges: [] },
  }, { transaction });
};

export const createWorkflow = async (req: Request, res: Response) => {
  const t = await sequelize.transaction();
  try {
    const { name, description } = req.body;
    const ownerId = req.user!.id;

    // 1. Create Workflow Container
    const workflow = await Workflow.create({
      name,
      description,
      ownerId,
      activeVersionId: null,
    }, { transaction: t });

    // 2. Create Initial Draft Version (v1)
    const version = await createInitialVersion(workflow.id, t);

    // 3. Log Audit
    await AuditLog.create({
      actorId: ownerId,
      action: 'CREATE_WORKFLOW',
      entityType: 'Workflow',
      entityId: workflow.id,
      changes: { name, description },
    }, { transaction: t });

    await t.commit();

    res.status(201).json({ workflow, currentVersion: version });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: 'Failed to create workflow', details: error });
  }
};

export const getWorkflows = async (req: Request, res: Response) => {
  try {
    // ADMIN sees all workflows; other roles see only their own
    const whereClause = req.user!.role === 'ADMIN' ? {} : { ownerId: req.user!.id };

    const workflows = await Workflow.findAll({
      where: whereClause,
      include: [
        { model: WorkflowVersion, as: 'activeVersion' },
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
      ],
      order: [['updatedAt', 'DESC']],
    });
    res.json(workflows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch workflows', details: error });
  }
};

export const getWorkflow = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const workflow = await Workflow.findByPk(id as string, {
      include: [
        { model: WorkflowVersion, as: 'versions', attributes: ['id', 'versionNumber', 'status', 'createdAt'] },
        { model: WorkflowVersion, as: 'activeVersion' },
      ],
    });

    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found' });
      return;
    }

    // Also fetch the current draft if exists, or the active version if no draft?
    // Usually we want the latest editable version (Draft)
    const draftVersion = await WorkflowVersion.findOne({
      where: { workflowId: id, status: 'DRAFT' },
    });

    res.json({ workflow, draftVersion });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch workflow', details: error });
  }
};

export const saveWorkflowVersion = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // workflowId
    const { definition } = req.body; // nodes, edges
    
    // Find the current DRAFT version
    let draft = await WorkflowVersion.findOne({
      where: { workflowId: id as string, status: 'DRAFT' },
    });

    if (!draft) {
      // If no draft exists (e.g. only Active exists), we must create a new Draft from Active
      // But typically a DRAFT should exist if we are in edit mode.
      // For now, assume we are updating an existing draft.
       res.status(400).json({ error: 'No draft version found. Please create a new draft.' });
       return;
    }

    draft.definition = definition;
    await draft.save();

    res.json({ message: 'Saved successfully', version: draft });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save workflow', details: error });
  }
};

export const publishWorkflow = async (req: Request, res: Response) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params; // workflowId

    // 1. Get current Draft
    const draft = await WorkflowVersion.findOne({
      where: { workflowId: id as string, status: 'DRAFT' },
      transaction: t,
    });
    
    if (!draft) {
      await t.rollback();
      res.status(400).json({ error: 'No draft to publish' });
      return;
    }

    // 1.5  Validate definition before publishing
    const definition = draft.definition as WorkflowDefinition;
    const validationErrors: ValidationResult['errors'] = [];

    if (!definition.nodes || !Array.isArray(definition.nodes)) {
      await t.rollback();
      res.status(400).json({ error: 'Invalid definition: nodes missing' });
      return;
    }

    const nodeIds = new Set<string>();
    definition.nodes.forEach(node => {
      if (nodeIds.has(node.id)) {
        validationErrors.push({ nodeId: node.id, message: 'Duplicate node ID' });
      }
      nodeIds.add(node.id);

      if (node.executionPolicy?.retryCount && node.executionPolicy.retryCount > 10) {
        validationErrors.push({ nodeId: node.id, message: 'Retry count cannot exceed 10' });
      }
    });

    if (!definition.nodes.find(n => n.type === 'trigger')) {
      validationErrors.push({ message: 'Workflow must have a trigger node' });
    }

    if (definition.edges) {
      definition.edges.forEach(edge => {
        if (!nodeIds.has(edge.source)) {
          validationErrors.push({ edgeId: edge.id, message: `Source node ${edge.source} does not exist` });
        }
        if (!nodeIds.has(edge.target)) {
          validationErrors.push({ edgeId: edge.id, message: `Target node ${edge.target} does not exist` });
        }
      });
    }

    if (validationErrors.length > 0) {
      await t.rollback();
      res.status(400).json({ error: 'Validation failed', errors: validationErrors });
      return;
    }

    // 2. Deprecate current Active (if any)
    const workflow = await Workflow.findByPk(id as string, { transaction: t });
    if (workflow?.activeVersionId) {
      await WorkflowVersion.update(
        { status: 'DEPRECATED' },
        { where: { id: workflow.activeVersionId, status: 'ACTIVE' }, transaction: t }
      );
    }

    // 3. Promote Draft to Active
    draft.status = 'ACTIVE';
    draft.publishedAt = new Date();
    await draft.save({ transaction: t });

    // 4. Update Workflow active pointer
    if (workflow) {
      workflow.activeVersionId = draft.id;
      await workflow.save({ transaction: t });
    }

    // 5. Create NEW Draft (vNext)
    await WorkflowVersion.create({
      workflowId: id as string,
      versionNumber: draft.versionNumber + 1,
      status: 'DRAFT',
      definition: draft.definition, // Clone current state
    }, { transaction: t });

    // 6. Audit Log
    await AuditLog.create({
        actorId: req.user!.id,
        action: 'PUBLISH_VERSION',
        entityType: 'WorkflowVersion',
        entityId: draft.id,
        changes: { status: 'ACTIVE', version: draft.versionNumber },
    }, { transaction: t });

    await t.commit();
    res.json({ message: 'Published successfully', activeVersion: draft });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: 'Failed to publish workflow', details: error });
  }
};

export const getVersions = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const versions = await WorkflowVersion.findAll({
      where: { workflowId: id as string },
      attributes: ['id', 'versionNumber', 'status', 'createdAt', 'publishedAt'],
      order: [['versionNumber', 'DESC']],
    });
    res.json(versions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch workflow versions', details: error });
  }
};

export const getCurrentExecution = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // Scoped to ANY version of this workflow that is currently running or pending
    const execution = await WorkflowExecution.findOne({
      where: {
        workflowId: id as string,
        status: {
          [Op.or]: ['RUNNING', 'PENDING'],
        },
      },
      order: [['createdAt', 'DESC']],
    });

    if (!execution) {
      res.json(null); // No active execution
      return;
    }

    res.json({
      id: execution.id,
      workflowVersionId: execution.workflowVersionId,
      status: execution.status,
      startedAt: execution.startedAt,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch current execution', details: error });
  }
};

export const validateDefinition = async (req: Request, res: Response) => {
  try {
    const definition = req.body as WorkflowDefinition;
    
    const errors: ValidationResult['errors'] = [];

    if (!definition.nodes || !Array.isArray(definition.nodes)) {
        res.status(400).json({ valid: false, errors: [{ message: 'Invalid definitions: nodes missing' }] });
        return;
    }

    // 1. Validation Logic (Simplified for now)
    const nodeIds = new Set<string>();
    
    definition.nodes.forEach(node => {
        if (nodeIds.has(node.id)) {
            errors.push({ nodeId: node.id, message: 'Duplicate node ID' });
        }
        nodeIds.add(node.id);

        // Validate Policy Limits (if applicable)
        if (node.executionPolicy) {
            if (node.executionPolicy.retryCount && node.executionPolicy.retryCount > 10) {
                 errors.push({ nodeId: node.id, message: 'Retry count cannot exceed 10' });
            }
        }
    });

    const triggerNode = definition.nodes.find(n => n.type === 'trigger');
    if (!triggerNode) {
        errors.push({ message: 'Workflow must have a trigger node' });
    }

    // Edge Validation
    if (definition.edges) {
        definition.edges.forEach(edge => {
            if (!nodeIds.has(edge.source)) {
                 errors.push({ edgeId: edge.id, message: `Source node ${edge.source} does not exist` });
            }
            if (!nodeIds.has(edge.target)) {
                 errors.push({ edgeId: edge.id, message: `Target node ${edge.target} does not exist` });
            }
        });
    }

    // Cycle Detection (BFS/DFS) - Optional but recommended
    // ...

    res.json({
        valid: errors.length === 0,
        errors
    });

  } catch (error) {
    res.status(500).json({ error: 'Validation failed', details: error });
  }
};
