import { User } from '@/types/user';
import { ROLE_CAPABILITIES, Resource, Action } from './roles';

/**
 * Checks if a user has permission to perform an action on a resource.
 * 
 * @param user The user object (can be null if not authenticated)
 * @param resource The resource being accessed (e.g., 'workflow', 'admin')
 * @param action The action being performed (e.g., 'read', 'write', 'run')
 * @returns boolean
 */
export function can(user: User | null, resource: Resource, action: Action): boolean {
  if (!user) return false;
  
  const role = user.role;
  if (!role) return false;

  const capabilities = ROLE_CAPABILITIES[role];
  if (!capabilities) return false;

  const resourcePermissions = capabilities[resource];

  if (resource === 'admin') {
    return resourcePermissions === true;
  }

  if (Array.isArray(resourcePermissions)) {
    return resourcePermissions.includes(action);
  }

  return false;
}

/**
 * Helper to check if a role is ADMIN
 */
export function isAdmin(user: User | null): boolean {
  return can(user, 'admin', 'read'); // 'read' is just a placeholder action for admin check
}
