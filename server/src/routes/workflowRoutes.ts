import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { canEdit, canView } from '../middleware/rbac';
import { requireOwnership } from '../middleware/ownership';
import {
  createWorkflow,
  getWorkflows,
  getWorkflow,
  saveWorkflowVersion,
  publishWorkflow,
  getVersions,
  getCurrentExecution,
  validateDefinition,
} from '../controllers/WorkflowController';


const router = Router();

// Apply authentication to all workflow routes
router.use(authenticate);

router.post('/', canEdit, createWorkflow);
router.get('/', canView, getWorkflows);
router.get('/:id', canView, getWorkflow);
router.put('/:id/version', canEdit, requireOwnership, saveWorkflowVersion);
router.post('/:id/publish', canEdit, requireOwnership, publishWorkflow);
router.get('/:id/versions', canView, getVersions);
router.get('/:id/executions/current', canView, getCurrentExecution);
router.post('/validate', canView, validateDefinition);

export default router;
