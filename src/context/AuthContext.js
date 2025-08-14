// src/context/AuthContext.js
import { createContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const res = await api.get('admin/profile');
      setUser(res.data.user || null);
    } catch (err) {
      setUser(null);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      await fetchProfile();
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  // Call this after successful login
  const login = async () => {
    setIsLoading(true);
    await fetchProfile();
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
