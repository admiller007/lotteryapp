"use client";
import { createContext, useContext, type ReactNode } from 'react';
import type { PrizeConflict } from '@/lib/types';

export interface WinnersContextValue {
  winners: Record<string, string[]>;
  pendingConflict: PrizeConflict | null;
  drawsPaused: boolean;
  // True once the first winners snapshot has arrived from Firestore.
  winnersSynced?: boolean;
}

const WinnersContext = createContext<WinnersContextValue | null>(null);

export const WinnersProvider = ({
  value,
  children,
}: {
  value: WinnersContextValue;
  children: ReactNode;
}) => <WinnersContext.Provider value={value}>{children}</WinnersContext.Provider>;

export const useWinners = (): WinnersContextValue => {
  const context = useContext(WinnersContext);
  if (!context) {
    throw new Error('useWinners must be used within an AppProvider');
  }
  return context;
};
