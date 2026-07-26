
import { User } from '@/types/user';
import { Workflow } from '@/types/workflow';
import { parseErrorMessage } from '@/lib/utils';

// Helper to get token
const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065'}/api/admin`;

const adminApiCall = async (endpoint: string, options: RequestInit = {}) => {
    const authHeader = getAuthHeader();
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(authHeader.Authorization ? { 'Authorization': authHeader.Authorization } : {}),
        ...options.headers,
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
            throw new Error('Sesi Anda telah berakhir atau Anda tidak memiliki akses ke fitur ini.');
        }
        const text = await response.text();
        try {
            const errorData = JSON.parse(text);
            throw new Error(parseErrorMessage(errorData, 'Permintaan gagal diproses.'));
        } catch (e) {
            if (e instanceof Error && e.message !== 'Permintaan gagal diproses.') {
                throw e;
            }
            console.error('API Error Response:', text);
            throw new Error('Gagal terhubung ke server. Silakan coba beberapa saat lagi.');
        }
    }

    const text = await response.text();
    try {
        return JSON.parse(text);
    } catch (e) {
        console.error('API Invalid JSON Response:', text);
        throw new Error('Invalid JSON response from server');
    }
};

export const AdminService = {
    // Dashboard
    getDashboardStats: async () => {
        return await adminApiCall('/overview');
    },

    getSystemHealth: async () => {
        return await adminApiCall('/system-health');
    },

    // Users
    getUsers: async (page = 1, limit = 10, search = '') => {
        const query = new URLSearchParams({ page: String(page), limit: String(limit), search });
        return await adminApiCall(`/users?${query.toString()}`);
    },

    updateUserRole: async (userId: string, role: string) => {
        return await adminApiCall(`/users/${userId}/role`, {
            method: 'PATCH',
            body: JSON.stringify({ role }),
        });
    },

    inviteUser: async (data: { name: string; email: string; password: string; role: string }) => {
        return await adminApiCall('/users/invite', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    deleteUser: async (userId: string) => {
        return await adminApiCall(`/users/${userId}`, {
            method: 'DELETE',
        });
    },

    // Workflows
    getWorkflows: async () => {
        return await adminApiCall('/workflows');
    },

    getWorkflowDetails: async (workflowId: string) => {
        return await adminApiCall(`/workflows/${workflowId}`);
    },

    getWorkflowExecutions: async (workflowId: string, page = 1, limit = 10) => {
        const query = new URLSearchParams({ page: String(page), limit: String(limit) });
        return await adminApiCall(`/workflows/${workflowId}/executions?${query.toString()}`);
    },

    toggleWorkflowStatus: async (workflowId: string) => {
        return await adminApiCall(`/workflows/${workflowId}/status`, {
            method: 'PATCH',
        });
    },

    deleteWorkflow: async (workflowId: string) => {
        return await adminApiCall(`/workflows/${workflowId}`, {
            method: 'DELETE',
        });
    },

    // Audit Logs
    getAuditLogs: async (page = 1, limit = 20) => {
        const query = new URLSearchParams({ page: String(page), limit: String(limit) });
        return await adminApiCall(`/audit-logs?${query.toString()}`);
    },

    // Settings
    getSettings: async () => {
        return await adminApiCall('/settings');
    },

    updateSettings: async (data: Record<string, any>) => {
        return await adminApiCall('/settings', {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    },

    // Notifications
    getNotifications: async (page = 1, limit = 20) => {
        const query = new URLSearchParams({ page: String(page), limit: String(limit) });
        return await adminApiCall(`/notifications?${query.toString()}`);
    },

    createNotification: async (data: { title: string; message: string; type: string; userId?: string }) => {
        return await adminApiCall('/notifications', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    markNotificationRead: async (id: string) => {
        return await adminApiCall(`/notifications/${id}/read`, {
            method: 'PATCH',
        });
    },

    markAllNotificationsRead: async () => {
        return await adminApiCall('/notifications/read-all', {
            method: 'PATCH',
        });
    },

    deleteNotification: async (id: string) => {
        return await adminApiCall(`/notifications/${id}`, {
            method: 'DELETE',
        });
    },
};
