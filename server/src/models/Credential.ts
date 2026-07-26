import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from './index';
import User from './User';

interface CredentialAttributes {
  id: string;
  name: string;
  key: string;
  encryptedValue: string;
  iv: string;
  authTag: string;
  ownerId: string;
  scope: 'GLOBAL' | 'USER';
  createdAt?: Date;
  updatedAt?: Date;
}

interface CredentialCreationAttributes
  extends Optional<CredentialAttributes, 'id' | 'createdAt' | 'updatedAt' | 'scope'> {}

class Credential
  extends Model<CredentialAttributes, CredentialCreationAttributes>
  implements CredentialAttributes {
  public id!: string;
  public name!: string;
  public key!: string;
  public encryptedValue!: string;
  public iv!: string;
  public authTag!: string;
  public ownerId!: string;
  public scope!: 'GLOBAL' | 'USER';
  public readonly owner?: User;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Credential.init(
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
    key: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    encryptedValue: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    iv: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    authTag: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ownerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    scope: {
      type: DataTypes.ENUM('GLOBAL', 'USER'),
      allowNull: false,
      defaultValue: 'USER',
    },
  },
  {
    sequelize,
    tableName: 'credentials',
    timestamps: true,
  }
);

export default Credential;
