import express from 'express';
import cors from 'cors';
import { json } from 'body-parser';
import helmet from 'helmet';
import { config } from './config';
import { sequelize } from './models';
import { authLimiter, loginLimiter, apiLimiter, adminLimiter, executionLimiter } from './middleware/rateLimit';

// Import Routes
import authRoutes from './routes/authRoutes';
import workflowRoutes from './routes/workflowRoutes';
import executionRoutes from './routes/executionRoutes';
import adminRoutes from './routes/adminRoutes';
import importExportRoutes from './routes/importExportRoutes';

import { createServer } from 'http';
import { initSocket } from './websocket/socket';
import { connectRedis } from './services/pubsub';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// ... (other imports)

const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
const io = initSocket(httpServer);

// Middleware
app.use(cors());
app.use(json({ limit: '1mb' })); // Limit JSON body size

// Security Headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'ws:', 'wss:'],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// Global Rate Limiter for all API routes
app.use('/api/', apiLimiter);

// Health Check (no rate limit)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

import credentialRoutes from './routes/credentialRoutes';
import webhookRoutes from './routes/webhookRoutes';
import aiRoutes from './routes/aiRoutes';

// Routes
console.log('Registering Routes...');

// Public Webhook trigger endpoint
app.use('/api/v1/webhooks', webhookRoutes);

// Apply strict rate limiting to auth routes
app.use('/api/auth', authLimiter);
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authRoutes);

app.use('/api/workflows', workflowRoutes);
app.use('/api/workflows', importExportRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/credentials', credentialRoutes);
app.use('/api/ai', aiRoutes);
app.get('/api/test-json', (req, res) => {
    console.log('GET /api/test-json hit');
    res.json({ message: 'JSON working' });
});

// Apply admin rate limiting
app.use('/api/admin', adminLimiter, (req, res, next) => {
    console.log(`Admin Route Hit: ${req.method} ${req.url}`);
    next();
}, adminRoutes);
console.log('Routes Registered');

// Error Handling Middleware
// 404 handler (must be before error handler)
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Start Server
const startServer = async () => {
  try {
    // Sync Database
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');

    if (config.db.sync) {
      console.log('DB_SYNC is enabled (true). Synchronizing database models...');
      await sequelize.sync({ alter: config.db.alter });
      console.log('Database models synchronized successfully.');
    } else {
      console.log('Database connected. Schema managed by migrations (run: npm run migrate).');
    }

    // Connect Redis Pub/Sub
    await connectRedis();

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
