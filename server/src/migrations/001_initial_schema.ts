import { QueryInterface, DataTypes } from 'sequelize';

/**
 * Initial Migration: Create all 6 tables for the Workflow Builder.
 *
 * Tables: users, workflows, workflow_versions, workflow_executions,
 * workflow_execution_steps, audit_logs
 */
export async function up(queryInterface: QueryInterface): Promise<void> {
  // ── 1. users ──────────────────────────────────────────────────────────
  await queryInterface.createTable('users', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'passwordHash',
    },
    role: {
      type: DataTypes.ENUM('ADMIN', 'EDITOR', 'EXECUTOR', 'VIEWER'),
      allowNull: false,
      defaultValue: 'VIEWER',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  });

  // ── 2. workflows ──────────────────────────────────────────────────────
  await queryInterface.createTable('workflows', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    ownerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    activeVersionId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  });

  // ── 3. workflow_versions ──────────────────────────────────────────────
  await queryInterface.createTable('workflow_versions', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    workflowId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'workflows', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    version: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    status: {
      type: DataTypes.ENUM('DRAFT', 'ACTIVE', 'DEPRECATED'),
      allowNull: false,
      defaultValue: 'DRAFT',
    },
    definition: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  });

  // Add FK from workflows.activeVersionId → workflow_versions.id
  // (deferred because workflow_versions didn't exist when workflows was created)
  await queryInterface.addConstraint('workflows', {
    fields: ['activeVersionId'],
    type: 'foreign key',
    name: 'fk_workflows_activeVersionId',
    references: { table: 'workflow_versions', field: 'id' },
    onUpdate: 'SET NULL',
    onDelete: 'SET NULL',
  });

  // ── 4. workflow_executions ────────────────────────────────────────────
  await queryInterface.createTable('workflow_executions', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    workflowId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'workflows', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    workflowVersionId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'workflow_versions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    triggerType: {
      type: DataTypes.ENUM('MANUAL', 'WEBHOOK', 'SCHEDULE'),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'RUNNING', 'COMPLETED', 'FAILED'),
      defaultValue: 'PENDING',
    },
    context: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  });

  // ── 5. workflow_execution_steps ───────────────────────────────────────
  await queryInterface.createTable('workflow_execution_steps', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    executionId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'workflow_executions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    nodeId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    nodeType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'SKIPPED'),
      defaultValue: 'PENDING',
    },
    input: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    output: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    error: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  });

  // ── 6. audit_logs ─────────────────────────────────────────────────────
  await queryInterface.createTable('audit_logs', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    actorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    entityType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    entityId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    changes: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    ipAddress: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    userAgent: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  });
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  // Drop in reverse order to respect foreign key constraints
  await queryInterface.dropTable('audit_logs');
  await queryInterface.dropTable('workflow_execution_steps');
  await queryInterface.dropTable('workflow_executions');
  await queryInterface.removeConstraint('workflows', 'fk_workflows_activeVersionId').catch(() => {});
  await queryInterface.dropTable('workflow_versions');
  await queryInterface.dropTable('workflows');
  await queryInterface.dropTable('users');
}
