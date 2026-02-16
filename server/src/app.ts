import express from 'express';
import cors from 'cors';
import { json } from 'body-parser';
import { config } from './config';
import { sequelize } from './models';

// Import Routes
import authRoutes from './routes/authRoutes';
import workflowRoutes from './routes/workflowRoutes';
import executionRoutes from './routes/executionRoutes';
import adminRoutes from './routes/adminRoutes';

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
console.log('Registering Routes...');
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/executions', executionRoutes);
app.get('/api/test-json', (req, res) => {
    console.log('GET /api/test-json hit');
    res.json({ message: 'JSON working' });
});
app.use('/api/admin', (req, res, next) => {
    console.log(`Admin Route Hit: ${req.method} ${req.url}`);
    next();
}, adminRoutes);
console.log('Routes Registered');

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

    // Database schema is managed by migrations.
    // Run: npm run migrate
    console.log('Database connected. Schema managed by migrations (run: npm run migrate).');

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
