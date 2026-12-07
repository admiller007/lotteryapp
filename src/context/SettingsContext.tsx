"use client";
import { createContext, useContext, type ReactNode } from 'react';
import type { DrawStyle } from '@/lib/types';

export interface LotterySettingsContextValue {
  isAuctionOpen: boolean;
  allocationsOpen: boolean;
  drawStyle: DrawStyle;
}

const LotterySettingsContext = createContext<LotterySettingsContextValue | null>(null);

export const LotterySettingsProvider = ({
  value,
  children,
}: {
  value: LotterySettingsContextValue;
  children: ReactNode;
}) => (
  <LotterySettingsContext.Provider value={value}>{children}</LotterySettingsContext.Provider>
);

export const useLotterySettings = (): LotterySettingsContextValue => {
  const context = useContext(LotterySettingsContext);
  if (!context) {
    throw new Error('useLotterySettings must be used within an AppProvider');
  }
  return context;
};
