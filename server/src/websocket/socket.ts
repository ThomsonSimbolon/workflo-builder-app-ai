import { Server as IOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { subClient } from '../services/pubsub';

interface AuthSocket extends Socket {
  user?: any;
}

let io: IOServer;

export const initSocket = (httpServer: HttpServer) => {
  io = new IOServer(httpServer, {
    cors: {
      origin: '*', // Configure properly in production
      methods: ['GET', 'POST'],
    },
  });

  // Authentication Middleware
  io.use((socket: AuthSocket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error: Token required'));
    }

    try {
      const decoded = jwt.verify(token, config.jwtSecret);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket: AuthSocket) => {
    console.log(`User connected: ${socket.user?.email} (${socket.id})`);

    // Join room based on user ID (for personal notifications)
    if (socket.user?.id) {
      socket.join(`user:${socket.user.id}`);
    }

    // Join room for specific workflow execution (client will request this)
    socket.on('join:execution', (executionId: string) => {
      console.log(`User ${socket.user?.email} joining execution room: ${executionId}`);
      socket.join(`execution:${executionId}`);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user?.email}`);
    });
  });

  // Subscribe to Redis events
  subClient.subscribe('workflow-events', (message) => {
    try {
      const event = JSON.parse(message);
      // Event Types: 'step:start', 'step:complete', 'execution:complete', 'execution:failed'
      
      const { executionId, type, data } = event;
      
      // Broadcast to specific execution room
      io.to(`execution:${executionId}`).emit(type, data);
      
      console.log(`[WS] Broadcasted ${type} to execution:${executionId}`);
    } catch (error) {
      console.error('Error parsing Redis message:', error);
    }
  });

  return io;
};
