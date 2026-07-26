import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { canEdit } from '../middleware/rbac';
import { requireOwnership } from '../middleware/ownership';
import { exportWorkflow, importWorkflow, validateImport } from '../controllers/ImportExportController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Export workflow (download as JSON)
router.get('/:id/export', canEdit, requireOwnership, exportWorkflow);

// Import workflow from JSON
router.post('/import', canEdit, importWorkflow);

// Validate import file (preview before import)
router.post('/import/validate', canEdit, validateImport);

export default router;
