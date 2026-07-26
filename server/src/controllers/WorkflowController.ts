import { Request, Response } from 'express';
import { Workflow, WorkflowVersion, User, sequelize, AuditLog, WorkflowExecution } from '../models';
import { Op } from 'sequelize';
import { WorkflowDefinition, ValidationResult } from '../types/workflow';
import { createWorkflowSchema, saveWorkflowVersionSchema, workflowDefinitionSchema } from '../utils/validation';
import { isValidUUID } from '../utils/sanitize';

// Helper to create initial draft
const createInitialVersion = async (workflowId: string, transaction: any) => {
  return await WorkflowVersion.create({
    workflowId,
    versionNumber: 1,
    status: 'DRAFT',
    definition: { nodes: [], edges: [] },
  }, { transaction });
};

/**
 * Create a new workflow
 */
export const createWorkflow = async (req: Request, res: Response) => {
  const t = await sequelize.transaction();

  try {
    // Validate input
    const validationResult = createWorkflowSchema.safeParse(req.body);
    if (!validationResult.success) {
      await t.rollback();
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid workflow data',
          details: validationResult.error.issues.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        },
      });
      return;
    }

    const { name, description } = validationResult.data;
    const ownerId = req.user!.id;

    // Create Workflow Container
    const workflow = await Workflow.create({
      name,
      description,
      ownerId,
      activeVersionId: null,
    }, { transaction: t });

    // Create Initial Draft Version (v1)
    const version = await createInitialVersion(workflow.id, t);

    // Log Audit
    await AuditLog.create({
      actorId: ownerId,
      action: 'CREATE_WORKFLOW',
      entityType: 'Workflow',
      entityId: workflow.id,
      changes: { name, description },
    }, { transaction: t });

    await t.commit();

    res.status(201).json({
      success: true,
      workflow,
      currentVersion: version,
    });
  } catch (error) {
    await t.rollback();
    console.error('Create workflow error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CREATE_WORKFLOW_FAILED',
        message: 'Failed to create workflow',
      },
    });
  }
};

/**
 * Get all workflows
 */
export const getWorkflows = async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const offset = (page - 1) * limit;

    const { count, rows: workflows } = await Workflow.findAndCountAll({
      include: [
        { model: WorkflowVersion, as: 'activeVersion' },
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
      ],
      order: [['updatedAt', 'DESC']],
      limit,
      offset,
    });

    res.json({
      success: true,
      workflows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get workflows error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_WORKFLOWS_FAILED',
        message: 'Failed to fetch workflows',
      },
    });
  }
};

/**
 * Get a single workflow by ID
 */
export const getWorkflow = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    // Validate UUID
    if (!id || !isValidUUID(id)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Invalid workflow ID format',
        },
      });
      return;
    }

    const workflow = await Workflow.findByPk(id, {
      include: [
        { model: WorkflowVersion, as: 'versions', attributes: ['id', 'versionNumber', 'status', 'createdAt'] },
        { model: WorkflowVersion, as: 'activeVersion' },
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
      ],
    });

    if (!workflow) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Workflow not found',
        },
      });
      return;
    }

    // Get the latest draft version
    const draftVersion = await WorkflowVersion.findOne({
      where: { workflowId: id, status: 'DRAFT' },
    });

    res.json({
      success: true,
      workflow,
      draftVersion,
    });
  } catch (error) {
    console.error('Get workflow error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_WORKFLOW_FAILED',
        message: 'Failed to fetch workflow',
      },
    });
  }
};

/**
 * Save workflow version (draft)
 */
export const saveWorkflowVersion = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    // Validate UUID
    if (!id || !isValidUUID(id)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Invalid workflow ID format',
        },
      });
      return;
    }

    // Validate definition
    const validationResult = saveWorkflowVersionSchema.safeParse(req.body);
    if (!validationResult.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid workflow definition',
          details: validationResult.error.issues.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        },
      });
      return;
    }

    const { definition } = validationResult.data;

    // Find the current DRAFT version
    let draft = await WorkflowVersion.findOne({
      where: { workflowId: id, status: 'DRAFT' },
    });

    if (!draft) {
      res.status(400).json({
        success: false,
        error: {
          code: 'NO_DRAFT',
          message: 'No draft version found. Please create a new draft.',
        },
      });
      return;
    }

    // Update draft
    draft.definition = definition;
    await draft.save();

    // Log audit
    await AuditLog.create({
      actorId: req.user!.id,
      action: 'SAVE_WORKFLOW',
      entityType: 'WorkflowVersion',
      entityId: draft.id,
      changes: { nodesCount: definition.nodes?.length || 0 },
    });

    res.json({
      success: true,
      message: 'Saved successfully',
      version: draft,
    });
  } catch (error) {
    console.error('Save workflow error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SAVE_WORKFLOW_FAILED',
        message: 'Failed to save workflow',
      },
    });
  }
};

/**
 * Publish workflow
 */
export const publishWorkflow = async (req: Request, res: Response) => {
  const t = await sequelize.transaction();

  try {
    const id = req.params.id as string;

    // Validate UUID
    if (!id || !isValidUUID(id)) {
      await t.rollback();
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Invalid workflow ID format',
        },
      });
      return;
    }

    // Get current Draft
    const draft = await WorkflowVersion.findOne({
      where: { workflowId: id, status: 'DRAFT' },
      transaction: t,
    });

    if (!draft) {
      await t.rollback();
      res.status(400).json({
        success: false,
        error: {
          code: 'NO_DRAFT',
          message: 'No draft to publish',
        },
      });
      return;
    }

    // Validate definition
    const definition = draft.definition as WorkflowDefinition;
    const validationErrors: ValidationResult['errors'] = [];

    if (!definition.nodes || !Array.isArray(definition.nodes)) {
      await t.rollback();
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_DEFINITION',
          message: 'Invalid definition: nodes missing',
        },
      });
      return;
    }

    // Validate nodes
    const nodeIds = new Set<string>();
    for (const node of definition.nodes) {
      if (nodeIds.has(node.id)) {
        validationErrors.push({ nodeId: node.id, message: 'Duplicate node ID' });
      }
      nodeIds.add(node.id);

      if (node.executionPolicy?.retryCount && node.executionPolicy.retryCount > 10) {
        validationErrors.push({ nodeId: node.id, message: 'Retry count cannot exceed 10' });
      }
    }

    // Must have a trigger
    if (!definition.nodes.find(n => n.type === 'trigger')) {
      validationErrors.push({ message: 'Workflow must have a trigger node' });
    }

    // Validate edges
    if (definition.edges) {
      for (const edge of definition.edges) {
        if (!nodeIds.has(edge.source)) {
          validationErrors.push({ edgeId: edge.id, message: `Source node ${edge.source} does not exist` });
        }
        if (!nodeIds.has(edge.target)) {
          validationErrors.push({ edgeId: edge.id, message: `Target node ${edge.target} does not exist` });
        }
      }
    }

    if (validationErrors.length > 0) {
      await t.rollback();
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Workflow validation failed',
          details: validationErrors,
        },
      });
      return;
    }

    // Deprecate current Active (if any)
    const workflow = await Workflow.findByPk(id, { transaction: t });
    if (workflow?.activeVersionId) {
      await WorkflowVersion.update(
        { status: 'DEPRECATED' },
        { where: { id: workflow.activeVersionId, status: 'ACTIVE' }, transaction: t }
      );
    }

    // Promote Draft to Active
    draft.status = 'ACTIVE';
    draft.publishedAt = new Date();
    await draft.save({ transaction: t });

    // Update Workflow active pointer
    if (workflow) {
      workflow.activeVersionId = draft.id;
      await workflow.save({ transaction: t });
    }

    // Create NEW Draft (vNext)
    await WorkflowVersion.create({
      workflowId: id,
      versionNumber: draft.versionNumber + 1,
      status: 'DRAFT',
      definition: draft.definition,
    }, { transaction: t });

    // Audit Log
    await AuditLog.create({
      actorId: req.user!.id,
      action: 'PUBLISH_VERSION',
      entityType: 'WorkflowVersion',
      entityId: draft.id,
      changes: { status: 'ACTIVE', version: draft.versionNumber },
    }, { transaction: t });

    await t.commit();

    res.json({
      success: true,
      message: 'Published successfully',
      activeVersion: draft,
    });
  } catch (error) {
    await t.rollback();
    console.error('Publish workflow error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PUBLISH_WORKFLOW_FAILED',
        message: 'Failed to publish workflow',
      },
    });
  }
};

/**
 * Get workflow versions
 */
export const getVersions = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    if (!id || !isValidUUID(id)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Invalid workflow ID format',
        },
      });
      return;
    }

    const versions = await WorkflowVersion.findAll({
      where: { workflowId: id },
      attributes: ['id', 'versionNumber', 'status', 'createdAt', 'publishedAt'],
      order: [['versionNumber', 'DESC']],
    });

    res.json({
      success: true,
      versions,
    });
  } catch (error) {
    console.error('Get versions error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_VERSIONS_FAILED',
        message: 'Failed to fetch workflow versions',
      },
    });
  }
};

/**
 * Get current execution for a workflow
 */
export const getCurrentExecution = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    if (!id || !isValidUUID(id)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Invalid workflow ID format',
        },
      });
      return;
    }

    const execution = await WorkflowExecution.findOne({
      where: {
        workflowId: id,
        status: {
          [Op.or]: ['RUNNING', 'PENDING'],
        },
      },
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      execution: execution ? {
        id: execution.id,
        workflowVersionId: execution.workflowVersionId,
        status: execution.status,
        startedAt: execution.startedAt,
      } : null,
    });
  } catch (error) {
    console.error('Get current execution error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_EXECUTION_FAILED',
        message: 'Failed to fetch current execution',
      },
    });
  }
};

/**
 * Validate workflow definition
 */
export const validateDefinition = async (req: Request, res: Response) => {
  try {
    const definitionResult = workflowDefinitionSchema.safeParse(req.body);

    if (!definitionResult.success) {
      res.status(400).json({
        success: false,
        valid: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid workflow definition',
          details: definitionResult.error.issues.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        },
      });
      return;
    }

    const definition = definitionResult.data;
    const errors: ValidationResult['errors'] = [];

    // Additional validation
    const nodeIds = new Set<string>();

    for (const node of definition.nodes) {
      if (nodeIds.has(node.id)) {
        errors.push({ nodeId: node.id, message: 'Duplicate node ID' });
      }
      nodeIds.add(node.id);

      if (node.executionPolicy?.retryCount && node.executionPolicy.retryCount > 10) {
        errors.push({ nodeId: node.id, message: 'Retry count cannot exceed 10' });
      }
    }

    const triggerNode = definition.nodes.find(n => n.type === 'trigger');
    if (!triggerNode) {
      errors.push({ message: 'Workflow must have a trigger node' });
    }

    // Edge validation
    if (definition.edges) {
      for (const edge of definition.edges) {
        if (!nodeIds.has(edge.source)) {
          errors.push({ edgeId: edge.id, message: `Source node ${edge.source} does not exist` });
        }
        if (!nodeIds.has(edge.target)) {
          errors.push({ edgeId: edge.id, message: `Target node ${edge.target} does not exist` });
        }
      }
    }

    res.json({
      success: true,
      valid: errors.length === 0,
      errors,
    });
  } catch (error) {
    console.error('Validate definition error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Failed to validate workflow definition',
      },
    });
  }
};
