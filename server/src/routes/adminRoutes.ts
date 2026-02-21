
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { isAdmin } from '../middleware/rbac';
import {
    getDashboardStats,
    getUsers,
    updateUserRole,
    inviteUser,
    deleteUser,
    getWorkflows,
    getWorkflowDetails,
    getWorkflowExecutions,
    toggleWorkflowStatus,
    deleteWorkflow,
    getAuditLogs,
    getSystemHealth,
    getSettings,
    updateSettings,
    getNotifications,
    createNotification,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
} from '../controllers/AdminController';

const router = Router();

// Apply Authentication and RBAC (Admin Only) to ALL routes
router.use(authenticate, isAdmin);

// Dashboard
router.get('/overview', getDashboardStats);
router.get('/system-health', getSystemHealth);

// Users
router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);
router.post('/users/invite', inviteUser);
router.delete('/users/:id', deleteUser);

// Workflows
router.get('/workflows', getWorkflows);
router.get('/workflows/:id', getWorkflowDetails);
router.get('/workflows/:id/executions', getWorkflowExecutions);
router.patch('/workflows/:id/status', toggleWorkflowStatus);
router.delete('/workflows/:id', deleteWorkflow);

// Audit Logs
router.get('/audit-logs', getAuditLogs);

// Settings
router.get('/settings', getSettings);
router.patch('/settings', updateSettings);

// Notifications
router.get('/notifications', getNotifications);
router.post('/notifications', createNotification);
router.patch('/notifications/:id/read', markNotificationRead);
router.patch('/notifications/read-all', markAllNotificationsRead);
router.delete('/notifications/:id', deleteNotification);

export default router;
