import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';

interface AuditLogAttributes {
  id: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  changes: object; // JSON diff
  createdAt?: Date;
}

interface AuditLogCreationAttributes extends Optional<AuditLogAttributes, 'id' | 'createdAt'> {}

class AuditLog extends Model<AuditLogAttributes, AuditLogCreationAttributes> implements AuditLogAttributes {
  public id!: string;
  public actorId!: string;
  public action!: string;
  public entityType!: string;
  public entityId!: string;
  public changes!: object;
  public readonly createdAt!: Date;
}

AuditLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    actorId: {
      type: DataTypes.UUID,
      allowNull: false,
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
      type: DataTypes.STRING,
      allowNull: false,
    },
    changes: {
      type: DataTypes.JSON,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'audit_logs',
    updatedAt: false,
    timestamps: true,
    indexes: [
      {
        fields: ['actorId'],
      },
      {
        fields: ['entityId'],
      },
    ],
  }
);

export default AuditLog;
