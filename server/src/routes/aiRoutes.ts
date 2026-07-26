import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { generateWorkflow, copilotAssist } from '../controllers/AIController';

const router = Router();

router.use(authenticate);

router.post('/generate', generateWorkflow);
router.post('/copilot', copilotAssist);

export default router;
