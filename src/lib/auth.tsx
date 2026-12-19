import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { checkIsOwner } from './admin-portfolio';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  roleLoading: boolean;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  isAdmin: false,
  roleLoading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Resolve the role once per signed-in user (server-side is_admin() RPC).
  useEffect(() => {
    if (loading) return;
    if (!user) {
      setIsAdmin(false);
      setRoleLoading(false);
      return;
    }
    let cancelled = false;
    setRoleLoading(true);
    checkIsOwner().then((v) => {
      if (cancelled) return;
      setIsAdmin(v);
      setRoleLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [loading, user?.id]);

  const value = useMemo(
    () => ({ user, loading, isAdmin, roleLoading }),
    [user, loading, isAdmin, roleLoading]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
