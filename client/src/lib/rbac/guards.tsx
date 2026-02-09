import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store/store';
import { can } from './permissions';
import { Resource, Action } from './roles';

interface RequirePermissionProps {
  resource: Resource;
  action: Action;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const RequirePermission: React.FC<RequirePermissionProps> = ({
  resource,
  action,
  fallback = null,
  children,
}) => {
  const { user } = useSelector((state: RootState) => state.auth);

  if (!can(user, resource, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
