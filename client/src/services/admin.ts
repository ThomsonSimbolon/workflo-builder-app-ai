
import { User } from '@/types/user'; // Assuming User type is here
import { Workflow } from '@/types/workflow'; // Assuming Workflow type is here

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
            throw new Error('Unauthorized access');
        }
        const text = await response.text();
        try {
            const errorData = JSON.parse(text);
            throw new Error(errorData.error || 'Admin Admin API Request failed');
        } catch (e) {
            console.error('API Error Response:', text);
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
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
    getDashboardStats: async () => {
        return await adminApiCall('/overview');
    },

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

    getWorkflows: async () => {
        return await adminApiCall('/workflows');
    },

    getAuditLogs: async (page = 1, limit = 20) => {
        const query = new URLSearchParams({ page: String(page), limit: String(limit) });
        return await adminApiCall(`/audit-logs?${query.toString()}`);
    },

    getSystemHealth: async () => {
        return await adminApiCall('/system-health');
    }
};
