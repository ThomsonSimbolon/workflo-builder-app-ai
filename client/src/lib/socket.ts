import { io, Socket } from 'socket.io-client';

const SERVER_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5065';

let socket: Socket | null = null;

export const getSocket = (token?: string) => {
  if (!socket && token) {
    socket = io(SERVER_URL, {
      auth: {
        token,
      },
      autoConnect: false, // We'll connect manually
    });
    
    socket.on('connect', () => {
        console.log('Socket connected:', socket?.id);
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

/**
 * Reset the socket instance completely.
 * Call this on logout so that next login creates a fresh connection
 * with the new user's token.
 */
export const resetSocket = () => {
  if (socket) {
    socket.disconnect();
    socket.removeAllListeners();
    socket = null;
  }
};
