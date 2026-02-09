import { io, Socket } from 'socket.io-client';

// In production, this should be an environment variable
const SERVER_URL = 'http://localhost:3001';

let socket: Socket;

export const getSocket = (token?: string) => {
  if (!socket && token) {
    socket = io(SERVER_URL, {
      auth: {
        token,
      },
      autoConnect: false, // We'll connect manually
    });
    
    socket.on('connect', () => {
        console.log('Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
        console.log('Socket disconnected');
    });

    socket.on('connect_error', (err) => {
        console.error('Socket connection error:', err);
    });
  }
  return socket;
};

export const connectSocket = () => {
  if (socket) {
    socket.connect();
  }
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
  }
};
