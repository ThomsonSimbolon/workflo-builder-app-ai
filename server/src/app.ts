import express from 'express';
import cors from 'cors';
import { json } from 'body-parser';
import { config } from './config';
import { sequelize } from './models';

// Import Routes
import authRoutes from './routes/authRoutes';
import workflowRoutes from './routes/workflowRoutes';
import executionRoutes from './routes/executionRoutes';

import { createServer } from 'http';
import { initSocket } from './websocket/socket';
import { connectRedis } from './services/pubsub';

// ... (other imports)

const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
const io = initSocket(httpServer);

// Middleware
app.use(cors());
app.use(json());

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/executions', executionRoutes);

// Error Handling Middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// Start Server
const startServer = async () => {
  try {
    // Sync Database
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');
    
    // Connect Redis Pub/Sub
    await connectRedis();

    // Database Sync based on environment flags
    if (config.db.sync) {
      await sequelize.sync({ force: true });
      console.log('Database models synchronized (Force: true).');
    } else if (config.db.alter) {
      await sequelize.sync({ alter: true });
      console.log('Database models synchronized (Alter: true).');
    } else {
      console.log('Database sync skipped (Sync/Alter: false).');
    }

    httpServer.listen(config.port, () => {
      console.log(`Server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

startServer();

export default app;
