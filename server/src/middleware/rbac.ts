import { Request, Response, NextFunction } from 'express';

type UserRole = 'ADMIN' | 'EDITOR' | 'EXECUTOR' | 'VIEWER';

export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ 
        error: 'Forbidden', 
        message: `Role ${req.user.role} is not authorized for this resource` 
      });
      return;
    }

    next();
  };
};

export const canExecute = requireRole(['ADMIN', 'EDITOR', 'EXECUTOR']);
export const canEdit = requireRole(['ADMIN', 'EDITOR']);
export const canView = requireRole(['ADMIN', 'EDITOR', 'EXECUTOR', 'VIEWER']);
export const isAdmin = requireRole(['ADMIN']);
