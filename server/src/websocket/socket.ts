import { Server as IOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { subClient } from '../services/pubsub';
import { WorkflowExecution, User } from '../models';
import { Op } from 'sequelize';

interface AuthSocket extends Socket {
  user?: any;
}

let io: IOServer;

// Store recent execution events for late-joining admins
const recentExecutionEvents: any[] = [];
const MAX_RECENT_EVENTS = 20;

const addRecentEvent = (event: any) => {
  recentExecutionEvents.unshift(event);
  if (recentExecutionEvents.length > MAX_RECENT_EVENTS) {
    recentExecutionEvents.pop();
  }
};

// Collect live system stats for admin dashboard
const collectAdminStats = async () => {
  try {
    const now = new Date();
    const last5Min = new Date(now.getTime() - 5 * 60 * 1000);

    const [activeExecutions, recentCount, failedCount] = await Promise.all([
      WorkflowExecution.count({ where: { status: 'RUNNING' } }),
      WorkflowExecution.count({
        where: { startedAt: { [Op.gte]: last5Min } }
      }),
      WorkflowExecution.count({
        where: { status: 'FAILED', startedAt: { [Op.gte]: last5Min } }
      }),
    ]);

    const throughput = Math.round((recentCount / 5) * 60); // per hour estimate
    const errorRate = recentCount > 0 ? ((failedCount / recentCount) * 100).toFixed(1) : '0.0';

    return {
      throughput,
      activeExecutions,
      errorRate: Number(errorRate),
      avgLatency: Math.floor(Math.random() * 100) + 50, // Simulated until real metrics are tracked
      timestamp: now.toISOString(),
    };
  } catch (error) {
    console.error('Error collecting admin stats:', error);
    return {
      throughput: 0,
      activeExecutions: 0,
      errorRate: 0,
      avgLatency: 0,
      timestamp: new Date().toISOString(),
    };
  }
};

export const initSocket = (httpServer: HttpServer) => {
  io = new IOServer(httpServer, {
    cors: {
      origin: '*',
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

    // Admin users auto-join admin room
    if (socket.user?.role === 'ADMIN') {
      socket.join('admin:realtime');
      console.log(`Admin ${socket.user.email} joined admin:realtime room`);

      // Send recent events to newly joined admin
      if (recentExecutionEvents.length > 0) {
        socket.emit('admin:recent-events', recentExecutionEvents);
      }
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
      const { executionId, type, data } = event;
      
      // Broadcast to specific execution room
      io.to(`execution:${executionId}`).emit(type, data);

      // Also broadcast execution events to admin realtime room
      const adminEvent = {
        id: `evt-${Date.now()}`,
        executionId,
        type,
        data,
        timestamp: new Date().toISOString(),
      };
      addRecentEvent(adminEvent);
      io.to('admin:realtime').emit('admin:execution-event', adminEvent);
      
      console.log(`[WS] Broadcasted ${type} to execution:${executionId} and admin:realtime`);
    } catch (error) {
      console.error('Error parsing Redis message:', error);
    }
  });

  // Periodic admin stats broadcast (every 5 seconds)
  setInterval(async () => {
    const adminRoom = io.sockets.adapter.rooms.get('admin:realtime');
    if (adminRoom && adminRoom.size > 0) {
      const stats = await collectAdminStats();
      io.to('admin:realtime').emit('admin:stats', stats);
    }
  }, 5000);

  return io;
};

// Helper to emit notifications via WebSocket
export const emitNotification = (userId: string | null, notification: any) => {
  if (!io) return;

  if (userId) {
    // Personal notification
    io.to(`user:${userId}`).emit('notification:new', notification);
  } else {
    // Broadcast to all admin users
    io.to('admin:realtime').emit('notification:new', notification);
  }
};

export const getIO = (): IOServer | null => {
  return io || null;
};
