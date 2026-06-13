import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../stores/useAuth';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({ socket: null, isConnected: false });

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { accessToken } = useAuth();

  useEffect(() => {
    // Connect to Express backend
    const socketIo = io('http://localhost:3001', {
      auth: { token: accessToken },
      autoConnect: false,
    });

    socketIo.on('connect', () => {
      console.log('✅ [Socket.IO] Connected to Express Backend');
      setIsConnected(true);
      socketIo.emit('subscribe:dashboard');
    });

    socketIo.on('disconnect', () => {
      console.warn('🛑 [Socket.IO] Disconnected');
      setIsConnected(false);
    });

    if (accessToken) {
      socketIo.connect();
      setSocket(socketIo);
    }

    return () => {
      socketIo.disconnect();
    };
  }, [accessToken]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
