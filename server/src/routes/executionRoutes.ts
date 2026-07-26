import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { canExecute, canView } from '../middleware/rbac';
import { triggerExecution, getExecutions, replayExecution } from '../controllers/ExecutionController';

const router = Router();

router.use(authenticate);

// POST /api/executions/:workflowId/trigger
router.post('/:workflowId/trigger', canExecute, triggerExecution);

// GET /api/executions/:workflowId
router.get('/:workflowId', canView, getExecutions);

// POST /api/executions/:executionId/replay
router.post('/:executionId/replay', canExecute, replayExecution);

export default router;
