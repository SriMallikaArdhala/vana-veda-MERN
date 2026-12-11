import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Stored in localStorage so refreshing the page keeps the user signed in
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
