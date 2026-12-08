import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthSession, UserProfile } from '../types';
import {
  loginAdminAccount,
  loginUserAccount,
  logoutSession,
  registerUserAccount,
  restoreActiveSession,
} from '../services/authService';
import { ensureSeedData, subscribeToDataChanges } from '../services/storage';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
  organization?: string;
  city?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  session: AuthSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isUser: boolean;
  isAdmin: boolean;
  loginUser: (email: string, password: string) => Promise<UserProfile>;
  registerUser: (input: RegisterInput) => Promise<UserProfile>;
  loginAdmin: (identifier: string, password: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  setUserProfile: (updated: UserProfile) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const hydrateSession = useCallback(async () => {
    ensureSeedData();
    try {
      const restored = await restoreActiveSession();
      setSession(restored.session);
      setUser(restored.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void hydrateSession();
    const unsubscribe = subscribeToDataChanges(() => {
      void hydrateSession();
    });
    return unsubscribe;
  }, [hydrateSession]);

  const loginUser = useCallback(async (email: string, password: string) => {
    const res = await loginUserAccount(email, password);
    setSession(res.session);
    setUser(res.user);
    return res.user;
  }, []);

  const registerUser = useCallback(async (input: RegisterInput) => {
    const res = await registerUserAccount(input);
    setSession(res.session);
    setUser(res.user);
    return res.user;
  }, []);

  const loginAdmin = useCallback(async (identifier: string, password: string) => {
    const res = await loginAdminAccount(identifier, password);
    setSession(res.session);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    await logoutSession(user);
    setSession(null);
    setUser(null);
  }, [user]);

  const setUserProfile = useCallback((updated: UserProfile) => {
    setUser(updated);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated: Boolean(session && user),
        isUser: session?.role === 'user' && user?.role === 'user',
        isAdmin: session?.role === 'admin' && user?.role === 'admin',
        loginUser,
        registerUser,
        loginAdmin,
        logout,
        setUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
