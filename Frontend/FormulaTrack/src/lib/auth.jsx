import React, { createContext, useContext, useEffect, useState } from 'react';
import { request, routes } from './api';
const AuthContext = createContext(null);
export function AuthProvider({children}) {
  const [token, setToken] = useState(() => sessionStorage.getItem('ft_token') || '');
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(!!token);
  useEffect(() => {
    let cancelled = false;
    if (!token) { setUser(null); setChecking(false); return; }
    setChecking(true);
    request(routes.whoami, {token}).then(data => { if (!cancelled) setUser(data); }).catch(() => {
      if (!cancelled) { sessionStorage.removeItem('ft_token'); setToken(''); setUser(null); }
    }).finally(() => { if (!cancelled) setChecking(false); });
    return () => { cancelled = true; };
  }, [token]);
  async function login(email, password) {
    const result = await request(routes.signin, { method: 'POST', body: JSON.stringify({ email, password }) });
    if (!result?.token) throw new Error('Aucun jeton reçu du backend.');
    sessionStorage.setItem('ft_token', result.token);
    setToken(result.token);
  }
  async function register(name, email, password) {
    const result = await request(routes.signup, { method: 'POST', body: JSON.stringify({ name, email, password }) });
    if (!result?.token) throw new Error('Aucun jeton reçu du backend.');
    sessionStorage.setItem('ft_token', result.token);
    setToken(result.token);
  }
  function logout() { sessionStorage.removeItem('ft_token'); setToken(''); setUser(null); }
  return <AuthContext.Provider value={{token,user,checking,login,register,logout}}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
