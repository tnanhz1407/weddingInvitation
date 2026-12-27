"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authClient, demoToken, signOut } from "./auth.api";
import { clearPrivateQueries } from "../invitations/query-keys";

export interface AuthSession {
  scope: string;
  accessToken: string;
}
interface AuthContextValue {
  ready: boolean;
  session: AuthSession | null;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const identityRef = useRef<string | null>(null);
  const scopeRef = useRef<string | null>(null);
  const sequence = useRef(0);
  const update = useCallback(
    (identity: string | null, accessToken: string | null) => {
      if (identity !== identityRef.current) {
        // Remove old private state before publishing the new session.
        void clearPrivateQueries(client);
        identityRef.current = identity;
        scopeRef.current = identity ? `session-${++sequence.current}` : null;
      }
      const scope = scopeRef.current;
      setSession(scope && accessToken ? { scope, accessToken } : null);
      setReady(true);
    },
    [client],
  );
  const refresh = useCallback(async () => {
    if (authClient) {
      const { data, error } = await authClient.auth.getSession();
      if (error) throw error;
      update(data.session?.user.id ?? null, data.session?.access_token ?? null);
    } else {
      const t = demoToken();
      update(t, t);
    }
  }, [update]);
  useEffect(() => {
    if (authClient) {
      // Auth changes are applied synchronously in the subscription;
      // don't await a Supabase request in this callback.
      const {
        data: { subscription },
      } = authClient.auth.onAuthStateChange((_event, s) =>
        update(s?.user.id ?? null, s?.access_token ?? null),
      );
      return () => subscription.unsubscribe();
    }
    const sync = () => {
      const t = demoToken();
      update(t, t);
    };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [update]);
  const logout = useCallback(async () => {
    await signOut();
    update(null, null);
  }, [update]);
  return (
    <AuthContext.Provider value={{ ready, session, refresh, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuthSession() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("AuthProvider is missing");
  return context;
}
