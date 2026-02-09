import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { canEdit, canExecute } from '../middleware/rbac';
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
router.get('/', getWorkflows);
router.get('/:id', getWorkflow);
router.put('/:id/version', canEdit, saveWorkflowVersion); // Saves to current Draft
router.post('/:id/publish', canEdit, publishWorkflow);
router.get('/:id/versions', getVersions);
router.get('/:id/executions/current', getCurrentExecution);
router.post('/validate', validateDefinition);

export default router;
