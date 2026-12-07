"use client";
import { createContext, useContext, type ReactNode } from 'react';
import type { AppUser, AuctionContextState } from '@/lib/types';

export interface AuthContextValue {
  currentUser: AppUser | null;
  isAdmin: boolean;
  // True once Firebase Auth has told us whether someone is signed in (and
  // their profile has loaded), so pages don't redirect before then.
  isHydrated: boolean;
  logout: () => Promise<void>;
  // Result of the last auth-related action (e.g. LOGIN_SUCCESS / LOGIN_ERROR),
  // used by the login page to react to the outcome.
  lastAction?: AuctionContextState['lastAction'];
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({
  value,
  children,
}: {
  value: AuthContextValue;
  children: ReactNode;
}) => <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AppProvider');
  }
  return context;
};
