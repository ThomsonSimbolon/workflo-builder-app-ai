import { UserRole } from '@/types/user';

/**
 * Returns the default route for a given user role.
 * 
 * Mapping:
 * - ADMIN -> /admin
 * - EDITOR, EXECUTOR, VIEWER -> /dashboard
 * 
 * @param role The user's role
 * @returns The default route path
 */
export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'EDITOR':
    case 'EXECUTOR':
    case 'VIEWER':
      return '/dashboard';
    default:
      return '/dashboard';
  }
}
