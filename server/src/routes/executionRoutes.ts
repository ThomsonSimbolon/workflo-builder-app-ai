import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { canExecute, canEdit, canView } from '../middleware/rbac';
import { triggerExecution, getExecutions } from '../controllers/ExecutionController';

const router = Router();

router.use(authenticate);

// POST /api/executions/:workflowId/trigger
router.post('/:workflowId/trigger', canExecute, triggerExecution);

// GET /api/executions/:workflowId
router.get('/:workflowId', canView, getExecutions);

export default router;
