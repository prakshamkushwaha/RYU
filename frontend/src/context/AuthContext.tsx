import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import api from "@/api";
import type { User } from "@/types";
interface AuthContextValue { user: User | null; loading: boolean; login: (email: string, password: string) => Promise<void>; register: (name: string, email: string, password: string) => Promise<void>; logout: () => void; }
const AuthContext = createContext<AuthContextValue | undefined>(undefined);
export function AuthProvider({ children }: { children: ReactNode }) {
 const [user, setUser] = useState<User | null>(null);
 const [loading, setLoading] = useState(true);
 useEffect(() => {
  const token = localStorage.getItem("ryu_token");
  if (!token) { setLoading(false); return; }
  api.get<User>("/api/auth/me").then(r => setUser(r.data)).catch(() => { localStorage.removeItem("ryu_token"); setUser(null); }).finally(() => setLoading(false));
 }, []);
 const login = async (email: string, password: string) => {
  const { data } = await api.post<{ access_token: string; user: User }>("/api/auth/login", { email, password });
  localStorage.setItem("ryu_token", data.access_token); setUser(data.user);
 };
 const register = async (name: string, email: string, password: string) => {
  const { data } = await api.post<{ access_token: string; user: User }>("/api/auth/register", { name, email, password });
  localStorage.setItem("ryu_token", data.access_token); setUser(data.user);
 };
 const logout = () => { localStorage.removeItem("ryu_token"); setUser(null); };
 const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error("useAuth must be used inside AuthProvider"); return context; }