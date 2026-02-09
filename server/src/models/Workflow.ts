import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';
import WorkflowVersion from './WorkflowVersion';

interface WorkflowAttributes {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  activeVersionId: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface WorkflowCreationAttributes extends Optional<WorkflowAttributes, 'id' | 'description' | 'activeVersionId' | 'createdAt' | 'updatedAt'> {}

class Workflow extends Model<WorkflowAttributes, WorkflowCreationAttributes> implements WorkflowAttributes {
  public id!: string;
  public name!: string;
  public description!: string | null;
  public ownerId!: string;
  public activeVersionId!: string | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  
  // Associations
  public readonly activeVersion?: WorkflowVersion;
}

Workflow.init(
  {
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
    },
    activeVersionId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'workflows',
    timestamps: true,
  }
);

export default Workflow;
