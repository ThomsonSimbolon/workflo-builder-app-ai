import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';

interface NotificationAttributes {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
  read: boolean;
  userId: string | null; // null = broadcast to all admins
  createdAt?: Date;
}

interface NotificationCreationAttributes extends Optional<NotificationAttributes, 'id' | 'read' | 'createdAt'> {}

class Notification extends Model<NotificationAttributes, NotificationCreationAttributes> implements NotificationAttributes {
  public id!: string;
  public title!: string;
  public message!: string;
  public type!: 'success' | 'warning' | 'error' | 'info';
  public read!: boolean;
  public userId!: string | null;
  public readonly createdAt!: Date;
}

Notification.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('success', 'warning', 'error', 'info'),
      allowNull: false,
      defaultValue: 'info',
    },
    read: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'notifications',
    updatedAt: false,
    timestamps: true,
    indexes: [
      { fields: ['userId'] },
      { fields: ['read'] },
      { fields: ['createdAt'] },
    ],
  }
);

export default Notification;
