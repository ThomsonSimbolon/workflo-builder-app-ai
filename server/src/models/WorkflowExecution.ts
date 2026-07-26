import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';
import WorkflowVersion from './WorkflowVersion';

interface WorkflowExecutionAttributes {
  id: string;
  workflowId: string;
  workflowVersionId: string;
  triggerType: 'MANUAL' | 'WEBHOOK' | 'SCHEDULE';
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  context: object; // Initial variables
  startedAt?: Date;
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface WorkflowExecutionCreationAttributes extends Optional<WorkflowExecutionAttributes, 'id' | 'createdAt' | 'updatedAt' | 'startedAt' | 'completedAt'> {}

class WorkflowExecution extends Model<WorkflowExecutionAttributes, WorkflowExecutionCreationAttributes> implements WorkflowExecutionAttributes {
  public id!: string;
  public workflowId!: string;
  public workflowVersionId!: string;
  public triggerType!: 'MANUAL' | 'WEBHOOK' | 'SCHEDULE';
  public status!: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  public context!: object;
  public startedAt?: Date;
  public completedAt?: Date;
  public readonly version?: WorkflowVersion;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

WorkflowExecution.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    workflowId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    workflowVersionId: {
      type: DataTypes.UUID,
      allowNull: false,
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
  },
  {
    sequelize,
    tableName: 'workflow_executions',
    timestamps: true,
  }
);

export default WorkflowExecution;
