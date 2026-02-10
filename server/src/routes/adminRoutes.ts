
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { isAdmin } from '../middleware/rbac';
import {
    getDashboardStats,
    getUsers,
    updateUserRole,
    inviteUser,
    getWorkflows,
    getAuditLogs,
    getSystemHealth
} from '../controllers/AdminController';

const router = Router();

// Apply Authentication and RBAC (Admin Only) to ALL routes
router.use(authenticate, isAdmin);

router.get('/overview', getDashboardStats);
router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);
router.post('/users/invite', inviteUser);
router.get('/workflows', getWorkflows);
router.get('/audit-logs', getAuditLogs);
router.get('/system-health', getSystemHealth);

export default router;
