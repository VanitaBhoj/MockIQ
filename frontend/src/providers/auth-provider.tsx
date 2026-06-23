'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { signOut } from 'firebase/auth';
import { authTokenStorage } from '@/lib/auth-token-storage';
import { firebaseAuth } from '@/lib/firebase';
import { authService } from '@/services/auth.service';
import type { AuthResponse, AuthUser } from '@/types/auth';

type AuthContextValue = {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (data: AuthResponse) => void;
  clearSession: () => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setSession = useCallback((data: AuthResponse) => {
    setUser(data.user);
    setAccessToken(data.tokens.accessToken);
    setRefreshToken(data.tokens.refreshToken);
    authTokenStorage.setTokens(data.tokens);
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    authTokenStorage.clearTokens();
  }, []);

  const logout = useCallback(async () => {
    const token = refreshToken ?? authTokenStorage.getRefreshToken();

    try {
      if (token) {
        await authService.logout(token);
      }
    } finally {
      await signOut(firebaseAuth).catch(() => undefined);
      clearSession();
    }
  }, [clearSession, refreshToken]);

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      const storedAccessToken = authTokenStorage.getAccessToken();
      const storedRefreshToken = authTokenStorage.getRefreshToken();

      if (!storedAccessToken && !storedRefreshToken) {
        if (active) {
          setIsLoading(false);
        }
        return;
      }

      try {
        setAccessToken(storedAccessToken);
        setRefreshToken(storedRefreshToken);

        if (storedAccessToken) {
          const currentUser = await authService.me();

          if (active) {
            setUser(currentUser);
            setAccessToken(authTokenStorage.getAccessToken());
            setRefreshToken(authTokenStorage.getRefreshToken());
          }
          return;
        }

        if (storedRefreshToken) {
          const refreshed = await authService.refreshToken(storedRefreshToken);

          if (active) {
            setSession(refreshed);
          }
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void hydrate();

    return () => {
      active = false;
    };
  }, [clearSession, setSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: Boolean(user && accessToken),
      isLoading,
      setSession,
      clearSession,
      logout,
    }),
    [accessToken, clearSession, isLoading, logout, refreshToken, setSession, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
