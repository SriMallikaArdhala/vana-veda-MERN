import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';

const AuthContext = createContext(null);
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('vanaveda_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('vanaveda_token') || null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user?._id || !token || token === 'demo-token') {
      return undefined;
    }

    // Load saved notifications from MongoDB
    api
      .get('/notifications')
      .then(({ data }) => setNotifications(data.notifications || []))
      .catch(() => {});

    // Connect Socket.IO and join this user's private room
    const socket = io(SOCKET_URL, { withCredentials: true });
    socket.emit('join', user._id);

    socket.on('notification', (newNotif) => {
      setNotifications((prev) => [newNotif, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, [user?._id, token]);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('vanaveda_user', JSON.stringify(userData));
    if (authToken) {
      localStorage.setItem('vanaveda_token', authToken);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setNotifications([]);
    localStorage.removeItem('vanaveda_user');
    localStorage.removeItem('vanaveda_token');
  };

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await api.put('/notifications/read-all');
    } catch {
      // Ignore if offline/demo
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        notifications,
        setNotifications,
        unreadCount,
        markAllRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
