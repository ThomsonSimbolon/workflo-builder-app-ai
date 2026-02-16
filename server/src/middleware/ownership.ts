import { Request, Response, NextFunction } from 'express';
import { Workflow } from '../models';

/**
 * Ownership Middleware
 * 
 * Ensures the authenticated user is the owner of the workflow,
 * OR is an ADMIN (who can manage any workflow).
 * 
 * Expects `req.params.id` to be the workflow ID.
 * Must be used AFTER `authenticate` middleware.
 */
export const requireOwnership = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const workflowId = req.params.id as string;

    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    // ADMIN bypasses ownership check
    if (req.user.role === 'ADMIN') {
      return next();
    }

    const workflow = await Workflow.findByPk(workflowId);

    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found' });
      return;
    }

    if (workflow.ownerId !== req.user.id) {
      res.status(403).json({
        error: 'Forbidden',
        message: 'You can only modify workflows you own',
      });
      return;
    }

    next();
  } catch (error) {
    res.status(500).json({ error: 'Ownership check failed', details: error });
  }
};
