import { Sequelize } from 'sequelize';
import { config } from '../config';

const sequelize = new Sequelize(
  config.db.name,
  config.db.user,
  config.db.password,
  {
    host: config.db.host,
    port: config.db.port,
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 5,
      min: 0,
    },
  }
);

import User from './User';
import Workflow from './Workflow';
import WorkflowVersion from './WorkflowVersion';
import WorkflowExecution from './WorkflowExecution';
import WorkflowExecutionStep from './WorkflowExecutionStep';
import AuditLog from './AuditLog';
import SystemSetting from './SystemSetting';
import Notification from './Notification';
import Credential from './Credential';

// --- Associations ---

// User -> Credential (Owner)
User.hasMany(Credential, { foreignKey: 'ownerId', as: 'credentials' });
Credential.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// User -> Workflow (Owner)
User.hasMany(Workflow, { foreignKey: 'ownerId', as: 'workflows' });
Workflow.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// Workflow -> WorkflowVersion
Workflow.hasMany(WorkflowVersion, { foreignKey: 'workflowId', as: 'versions' });
WorkflowVersion.belongsTo(Workflow, { foreignKey: 'workflowId', as: 'workflow' });

// Workflow -> Active Version (One-to-One mostly)
Workflow.belongsTo(WorkflowVersion, { foreignKey: 'activeVersionId', as: 'activeVersion', constraints: false });

// WorkflowVersion -> WorkflowExecution
WorkflowVersion.hasMany(WorkflowExecution, { foreignKey: 'workflowVersionId', as: 'executions' });
WorkflowExecution.belongsTo(WorkflowVersion, { foreignKey: 'workflowVersionId', as: 'version' });

// Workflow -> WorkflowExecution (Indirectly useful for querying all executions of a workflow)
Workflow.hasMany(WorkflowExecution, { foreignKey: 'workflowId', as: 'executions' });
WorkflowExecution.belongsTo(Workflow, { foreignKey: 'workflowId', as: 'workflow' });

// WorkflowExecution -> WorkflowExecutionStep
WorkflowExecution.hasMany(WorkflowExecutionStep, { foreignKey: 'executionId', as: 'steps' });
WorkflowExecutionStep.belongsTo(WorkflowExecution, { foreignKey: 'executionId', as: 'execution' });

// AuditLog -> User (Actor)
User.hasMany(AuditLog, { foreignKey: 'actorId', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'actorId', as: 'actor' });

// Notification -> User (Target)
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// SystemSetting -> User (Updated By)
SystemSetting.belongsTo(User, { foreignKey: 'updatedBy', as: 'updater' });

export {
  sequelize,
  User,
  Workflow,
  WorkflowVersion,
  WorkflowExecution,
  WorkflowExecutionStep,
  AuditLog,
  SystemSetting,
  Notification,
  Credential,
};
