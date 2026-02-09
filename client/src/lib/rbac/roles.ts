import { UserRole } from '@/types/user';

export type Action = 'read' | 'write' | 'publish' | 'run' | 'cancel';
export type Resource = 'admin' | 'workflow' | 'execution' | 'user';

export type RoleCapabilities = {
  [key in UserRole]: {
    [key in Resource]?: boolean | Action[];
  };
};

export const ROLE_CAPABILITIES: RoleCapabilities = {
  ADMIN: {
    admin: true,
    workflow: ['read', 'write', 'publish', 'run'],
    execution: ['read', 'cancel'],
    user: ['read', 'write'],
  },

  EDITOR: {
    admin: false,
    workflow: ['read', 'write', 'publish'],
    execution: ['read'],
    user: [],
  },

  EXECUTOR: {
    admin: false,
    workflow: ['read'],
    execution: ['read', 'run'],
    user: [],
  },

  VIEWER: {
    admin: false,
    workflow: ['read'],
    execution: ['read'],
    user: [],
  },
};
