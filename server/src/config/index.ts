import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env'), override: true });

export const config = {
  port: process.env.PORT || 5065,
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'workflow_builder',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    sync: process.env.DB_SYNC === 'true',
    alter: process.env.DB_ALTER === 'true',
  },
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_key_123',
  jwtExpiresIn: '24h' as const,
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
  },
};
