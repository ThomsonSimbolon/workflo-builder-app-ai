import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';

interface WorkflowVersionAttributes {
  id: string;
  workflowId: string;
  versionNumber: number;
  status: 'DRAFT' | 'ACTIVE' | 'DEPRECATED';
  definition: object; // JSON snapshot of nodes and edges
  createdAt?: Date;
  updatedAt?: Date;
  publishedAt?: Date;
}

interface WorkflowVersionCreationAttributes extends Optional<WorkflowVersionAttributes, 'id' | 'createdAt' | 'updatedAt' | 'publishedAt'> {}

class WorkflowVersion extends Model<WorkflowVersionAttributes, WorkflowVersionCreationAttributes> implements WorkflowVersionAttributes {
  public id!: string;
  public workflowId!: string;
  public versionNumber!: number;
  public status!: 'DRAFT' | 'ACTIVE' | 'DEPRECATED';
  public definition!: object;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public publishedAt?: Date;
}

WorkflowVersion.init(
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
    versionNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('DRAFT', 'ACTIVE', 'DEPRECATED'),
      defaultValue: 'DRAFT',
    },
    definition: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: { nodes: [], edges: [] },
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'workflow_versions',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['workflowId', 'versionNumber'],
      },
    ],
  }
);

export default WorkflowVersion;
