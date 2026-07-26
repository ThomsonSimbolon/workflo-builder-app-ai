import { Request, Response } from 'express';
import { Workflow, WorkflowVersion, User, sequelize, AuditLog } from '../models';
import { isValidUUID, sanitizeString } from '../utils/sanitize';

/**
 * Export workflow as JSON (for download/backup)
 */
export const exportWorkflow = async (req: Request, res: Response) => {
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

    // Fetch workflow with all versions
    const workflow = await Workflow.findByPk(id, {
      include: [
        { model: WorkflowVersion, as: 'versions' },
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

    // Get the active version for export
    const activeVersion = await WorkflowVersion.findOne({
      where: { workflowId: id, status: 'ACTIVE' },
    });

    const draftVersion = await WorkflowVersion.findOne({
      where: { workflowId: id, status: 'DRAFT' },
    });

    // Get owner info from the included model
    const ownerInfo = (workflow as any).owner ? {
      id: (workflow as any).owner.id,
      name: (workflow as any).owner.name,
      email: (workflow as any).owner.email,
    } : null;

    // Create export payload
    const exportData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      exportedBy: req.user?.id,
      workflow: {
        id: workflow.id,
        name: workflow.name,
        description: workflow.description,
        owner: ownerInfo,
        activeVersion: activeVersion
          ? {
              id: activeVersion.id,
              versionNumber: activeVersion.versionNumber,
              publishedAt: activeVersion.publishedAt,
              definition: activeVersion.definition,
            }
          : null,
        draftVersion: draftVersion
          ? {
              id: draftVersion.id,
              versionNumber: draftVersion.versionNumber,
              definition: draftVersion.definition,
            }
          : null,
      },
    };

    // Log the export action
    await AuditLog.create({
      actorId: req.user!.id,
      action: 'EXPORT_WORKFLOW',
      entityType: 'Workflow',
      entityId: id,
      changes: { name: workflow.name },
    });

    // Send as downloadable JSON
    const filename = `${sanitizeString(workflow.name).replace(/[^a-zA-Z0-9]/g, '_')}_${id}.workflow.json`;

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.json(exportData);
  } catch (error) {
    console.error('Export workflow error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'EXPORT_FAILED',
        message: 'Failed to export workflow',
      },
    });
  }
};

/**
 * Import workflow from JSON
 */
export const importWorkflow = async (req: Request, res: Response) => {
  const t = await sequelize.transaction();

  try {
    const importData = req.body;

    // Validate import structure
    if (!importData || !importData.workflow) {
      await t.rollback();
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_IMPORT',
          message: 'Invalid import file format',
        },
      });
      return;
    }

    // Check version compatibility
    const importVersion = importData.version || '1.0';
    if (!['1.0'].includes(importVersion)) {
      await t.rollback();
      res.status(400).json({
        success: false,
        error: {
          code: 'INCOMPATIBLE_VERSION',
          message: `Import version ${importVersion} is not supported. Supported versions: 1.0`,
        },
      });
      return;
    }

    const { workflow: workflowData } = importData;

    // Validate required fields
    if (!workflowData.name || !workflowData.activeVersion?.definition) {
      await t.rollback();
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_WORKFLOW_DATA',
          message: 'Workflow must have a name and a version definition',
        },
      });
      return;
    }

    // Validate workflow definition structure
    const definition = workflowData.activeVersion.definition;
    if (!definition.nodes || !Array.isArray(definition.nodes)) {
      await t.rollback();
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_DEFINITION',
          message: 'Workflow definition must contain nodes array',
        },
      });
      return;
    }

    // Sanitize workflow name
    const sanitizedName = sanitizeString(workflowData.name).substring(0, 255) || 'Imported Workflow';
    const sanitizedDescription = workflowData.description
      ? sanitizeString(workflowData.description).substring(0, 2000)
      : null;

    // Create new workflow
    const newWorkflow = await Workflow.create(
      {
        name: sanitizedName,
        description: sanitizedDescription,
        ownerId: req.user!.id,
        activeVersionId: null,
      },
      { transaction: t }
    );

    // Create initial draft version with the imported definition
    const newVersion = await WorkflowVersion.create(
      {
        workflowId: newWorkflow.id,
        versionNumber: 1,
        status: 'DRAFT',
        definition: definition,
        publishedAt: workflowData.activeVersion?.publishedAt || null,
      },
      { transaction: t }
    );

    // Log the import action
    await AuditLog.create(
      {
        actorId: req.user!.id,
        action: 'IMPORT_WORKFLOW',
        entityType: 'Workflow',
        entityId: newWorkflow.id,
        changes: {
          originalName: workflowData.name,
          originalId: workflowData.id,
          importedAt: new Date().toISOString(),
        },
      },
      { transaction: t }
    );

    await t.commit();

    res.status(201).json({
      success: true,
      message: 'Workflow imported successfully',
      workflow: {
        id: newWorkflow.id,
        name: newWorkflow.name,
        description: newWorkflow.description,
      },
      version: {
        id: newVersion.id,
        versionNumber: newVersion.versionNumber,
      },
    });
  } catch (error) {
    await t.rollback();
    console.error('Import workflow error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'IMPORT_FAILED',
        message: 'Failed to import workflow',
      },
    });
  }
};

/**
 * Validate workflow import file (preview)
 */
export const validateImport = async (req: Request, res: Response) => {
  try {
    const importData = req.body;

    // Basic structure validation
    if (!importData || !importData.workflow) {
      res.status(400).json({
        success: false,
        valid: false,
        error: {
          code: 'INVALID_FORMAT',
          message: 'Invalid import file format',
        },
      });
      return;
    }

    const { workflow: workflowData } = importData;
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check required fields
    if (!workflowData.name) {
      errors.push('Workflow name is required');
    }

    if (!workflowData.activeVersion?.definition) {
      errors.push('Workflow definition is required');
    } else {
      const definition = workflowData.activeVersion.definition;

      // Check for trigger node
      if (!definition.nodes?.find((n: any) => n.type === 'trigger')) {
        warnings.push('Workflow does not have a trigger node');
      }

      // Check for disconnected nodes
      if (definition.nodes?.length > 0 && (!definition.edges || definition.edges.length === 0)) {
        warnings.push('Workflow has no connections');
      }
    }

    // Check version compatibility
    const importVersion = importData.version || '1.0';
    if (!['1.0'].includes(importVersion)) {
      errors.push(`Import version ${importVersion} is not supported`);
    }

    res.json({
      success: true,
      valid: errors.length === 0,
      errors,
      warnings,
      preview: {
        name: workflowData.name,
        description: workflowData.description || null,
        nodeCount: workflowData.activeVersion?.definition?.nodes?.length || 0,
        edgeCount: workflowData.activeVersion?.definition?.edges?.length || 0,
        originalId: workflowData.id || null,
      },
    });
  } catch (error) {
    console.error('Validate import error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Failed to validate import file',
      },
    });
  }
};
