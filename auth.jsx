import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';
const Ctx = createContext(); export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined);
  const refresh = () => api('GET', '/auth/me').then(d => setUser(d.user)).catch(() => setUser(null));
  useEffect(() => { refresh(); }, []);
  const login = async b => { const d = await api('POST', '/auth/login', b); setUser(d.user); };
  const register = async b => { const d = await api('POST', '/auth/register', b); setUser(d.user); };
  const logout = async () => { await api('POST', '/auth/logout'); setUser(null); };
  return <Ctx.Provider value={{ user, refresh, login, register, logout }}>{children}</Ctx.Provider>;
}
