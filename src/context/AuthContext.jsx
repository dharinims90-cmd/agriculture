import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { getSocket } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('agriconnect_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    const token = localStorage.getItem('agriconnect_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/api/auth/me');
      setUser(data);
      localStorage.setItem('agriconnect_user', JSON.stringify(data));
      getSocket().emit('join_user', { user_id: data.id });
    } catch {
      setUser(null);
      localStorage.removeItem('agriconnect_token');
      localStorage.removeItem('agriconnect_user');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (identifier, password) => {
    const { data } = await api.post('/api/auth/login', { identifier, password });
    localStorage.setItem('agriconnect_token', data.access_token);
    localStorage.setItem('agriconnect_user', JSON.stringify(data.user));
    setUser(data.user);
    getSocket().emit('join_user', { user_id: data.user.id });
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/api/auth/register', payload);
    localStorage.setItem('agriconnect_token', data.access_token);
    localStorage.setItem('agriconnect_user', JSON.stringify(data.user));
    setUser(data.user);
    getSocket().emit('join_user', { user_id: data.user.id });
    return data.user;
  };

  const setSession = (token, userData) => {
    localStorage.setItem('agriconnect_token', token);
    localStorage.setItem('agriconnect_user', JSON.stringify(userData));
    setUser(userData);
    getSocket().emit('join_user', { user_id: userData.id });
  };

  const logout = () => {
    localStorage.removeItem('agriconnect_token');
    localStorage.removeItem('agriconnect_user');
    setUser(null);
  };

  const refreshUser = async () => {
    await fetchMe();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setSession, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
