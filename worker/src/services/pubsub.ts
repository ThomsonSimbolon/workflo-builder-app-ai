import { createClient } from 'redis';
import { config } from '../config';

// Publisher Client
export const pubClient = createClient({
  socket: {
    host: config.redis.host,
    port: config.redis.port,
  },
});

pubClient.on('error', (err) => console.error('Redis Pub Client Error', err));

// Subscriber Client (Used by Socket.io)
export const subClient = pubClient.duplicate();

subClient.on('error', (err) => console.error('Redis Sub Client Error', err));

export const connectRedis = async () => {
  await Promise.all([pubClient.connect(), subClient.connect()]);
  console.log('Redis Pub/Sub clients connected');
};

export const publishEvent = async (channel: string, message: object) => {
  await pubClient.publish(channel, JSON.stringify(message));
};
