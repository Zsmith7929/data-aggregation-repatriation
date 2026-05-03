'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { api } from "./api";
import type { User } from "./types";

interface AuthCtx {
  user: User | null;
  ready: boolean;
  login: (username: string, password: string) => Promise<User>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") { setReady(true); return; }
    const t = window.localStorage.getItem("cpd_jwt");
    if (!t) { setReady(true); return; }
    api.me()
      .then((u) => setUser(u))
      .catch(() => window.localStorage.removeItem("cpd_jwt"))
      .finally(() => setReady(true));
  }, []);

  const login = async (username: string, password: string) => {
    const resp = await api.login(username, password);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("cpd_jwt", resp.token);
    }
    setUser(resp.user);
    const dest = resp.user.persona === "command" ? "/command"
              : resp.user.persona === "analyst" ? "/analyst"
              : "/officer";
    router.push(dest);
    return resp.user;
  };

  const logout = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("cpd_jwt");
    }
    setUser(null);
    router.push("/login");
  };

  return <Ctx.Provider value={{ user, ready, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}

export function RequireAuth({
  roles,
  children,
}: {
  roles?: User["persona"][];
  children: ReactNode;
}) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname || "/")}`);
      return;
    }
    if (roles && !roles.includes(user.persona)) {
      const dest = user.persona === "command" ? "/command"
                : user.persona === "analyst" ? "/analyst"
                : "/officer";
      router.push(dest);
    }
  }, [ready, user, roles, router, pathname]);

  if (!ready || !user) return <div style={{padding: 32, color: 'var(--ink-3)'}}>Loading…</div>;
  if (roles && !roles.includes(user.persona)) return null;
  return <>{children}</>;
}
