import { Request, Response, NextFunction } from 'express';
import { AuditLog } from '../models';

export const logAudit = async (
  actorId: string,
  action: string,
  entityType: string,
  entityId: string,
  changes: object
) => {
  try {
    await AuditLog.create({
      actorId,
      action,
      entityType,
      entityId,
      changes,
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
    // Silent fail to not block the main transaction? 
    // Ideally should be part of the transaction.
  }
};

// Express middleware for logging specific requests?
// Usually audit logs are better called explicitly from Controllers/Services 
// where the business logic context is known.
