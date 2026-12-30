import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('smartstock_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('smartstock_token') || '');
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('smartstock_token')));

  const persistSession = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    if (newToken) localStorage.setItem('smartstock_token', newToken);
    else localStorage.removeItem('smartstock_token');
    if (newUser) localStorage.setItem('smartstock_user', JSON.stringify(newUser));
    else localStorage.removeItem('smartstock_user');
  };

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('smartstock_token')) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      persistSession(localStorage.getItem('smartstock_token'), res.data.data.user);
    } catch {
      persistSession('', null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: t, user: u } = res.data.data;
    persistSession(t, u);
    return u;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    }
    persistSession('', null);
  };

  const updateLocalUser = (updatedUser) => {
    persistSession(token, updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshUser,
        updateLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
