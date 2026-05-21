// ═══════════════════════════════════════════════════════════
// Sociofy — Auth Context
// ═══════════════════════════════════════════════════════════

import {
  createContext, useContext, useState, useEffect, useCallback,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router';
import { authService } from '../api/auth.service';
import { supabase } from '../supabase';
import type { PlanTier, User } from '../api/types';

// ─── Context Shape ─────────────────────────────────────────

interface AuthContextValue {
  user: Pick<User, 'id' | 'name' | 'email' | 'plan_tier'> | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  planTier: PlanTier;
  login: (email: string, password: string) => Promise<{ requiresOtp: boolean; phone_last4?: string; userId?: string }>;
  verifyLoginOtp: (userId: string, otp: string) => Promise<void>;
  signupWithGoogle: () => void;
  signupWithEmail: (name: string, email: string, password: string, phone: string) => Promise<{ phone_last4: string }>;
  verifySignupOtp: (phone: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ──────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthContextValue['user']>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ─── Load user on mount via Supabase session ────────────
  useEffect(() => {
    let cancelled = false;

    // onAuthStateChange is the canonical way to react to Supabase session changes
    // (initial load, OAuth redirects, token refresh, signout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (cancelled) return;
        if (session?.user) {
          try {
            const u = await authService.getCurrentUser();
            if (!cancelled) setUser(u);
          } catch {
            if (!cancelled) setUser(null);
          }
        } else {
          if (!cancelled) setUser(null);
        }
        if (!cancelled) setIsLoading(false);
      }
    );

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  // ─── Auto-refresh: check JWT expiry every 60 seconds ───
  // Supabase handles token refresh natively, but we keep this
  // to proactively update the user state when the token rotates.
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(async () => {
      // Skip refresh when tab is hidden to save battery on mobile
      if (typeof document !== 'undefined' && document.hidden) return;

      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const expiresAt = (session.expires_at || 0) * 1000;
        const oneDayFromNow = Date.now() + 24 * 60 * 60 * 1000;

        if (expiresAt < oneDayFromNow) {
          const result = await authService.refreshToken();
          if (result) setUser(result.user);
        }
      } catch {
        // Silently ignore refresh errors; Supabase will handle expiry
      }
    }, 60_000);

    return () => clearInterval(interval);
  }, [user]);

  const refreshUser = useCallback(async () => {
    const u = await authService.getCurrentUser();
    setUser(u);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authService.login({ email, password });
    if ('token' in result) {
      setUser(result.user);
      return { requiresOtp: false };
    }
    return { requiresOtp: true, phone_last4: result.phone_last4, userId: (result as any).user_id };
  }, []);

  const verifyLoginOtp = useCallback(async (userId: string, otp: string) => {
    const result = await authService.verifyLoginOtp(userId, otp);
    setUser(result.user);
  }, []);

  const signupWithGoogle = useCallback(() => {
    authService.signupWithGoogle();
  }, []);

  const signupWithEmail = useCallback(async (
    name: string, email: string, password: string, phone: string
  ) => {
    const result = await authService.signupWithEmail({
      name, email, password, phone_number: phone,
    });
    return { phone_last4: result.phone_last4 };
  }, []);

  const verifySignupOtp = useCallback(async (phone: string, otp: string) => {
    const result = await authService.verifySignupOtp({
      phone_number: phone, otp,
    });
    setUser(result.user);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const logoutAll = useCallback(async () => {
    await authService.logoutAll();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        planTier: user?.plan_tier || 'free',
        login,
        verifyLoginOtp,
        signupWithGoogle,
        signupWithEmail,
        verifySignupOtp,
        logout,
        logoutAll,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// ─── Protected Route Wrapper ───────────────────────────────

export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#eff0ec]">
        <div className="w-8 h-8 rounded-full border-4 border-[#1e2330] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;
  return <>{children}</>;
}
