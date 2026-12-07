"use client";
import { createContext, useContext, type ReactNode } from 'react';
import type { Prize, PrizeTier, DirectoryUser } from '@/lib/types';

export interface PrizesContextValue {
  prizes: Prize[];
  prizeTiers: PrizeTier[];
  // Map of user ID -> public user info, for names and photos on the draw and
  // winners screens. Users are keyed by document ID (used by allocations and
  // winners) and also by employeeId for older records.
  allUsers: Record<string, DirectoryUser>;
}

const PrizesContext = createContext<PrizesContextValue | null>(null);

export const PrizesProvider = ({
  value,
  children,
}: {
  value: PrizesContextValue;
  children: ReactNode;
}) => <PrizesContext.Provider value={value}>{children}</PrizesContext.Provider>;

export const usePrizes = (): PrizesContextValue => {
  const context = useContext(PrizesContext);
  if (!context) {
    throw new Error('usePrizes must be used within an AppProvider');
  }
  return context;
};
