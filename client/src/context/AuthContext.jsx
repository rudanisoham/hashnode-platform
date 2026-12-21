import { createContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const token = localStorage.getItem('hashnode_token');
    if (!token) {
      setStatus('guest');
      return;
    }

    api
      .get('/auth/me')
      .then(({ data }) => {
        setUser(data.user);
        setStatus('authenticated');
      })
      .catch(() => {
        localStorage.removeItem('hashnode_token');
        setStatus('guest');
      });
  }, []);

  const authenticate = (data) => {
    localStorage.setItem('hashnode_token', data.token);
    setUser(data.user);
    setStatus('authenticated');
  };

  const logout = () => {
    localStorage.removeItem('hashnode_token');
    setUser(null);
    setStatus('guest');
  };

  const value = useMemo(
    () => ({ user, status, authenticate, logout }),
    [user, status],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
