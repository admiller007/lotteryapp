"use client";
import { createContext, useContext, type Dispatch, type ReactNode } from 'react';
import type { AuctionAction } from '@/lib/types';

const AppDispatchContext = createContext<Dispatch<AuctionAction> | null>(null);

export const AppDispatchProvider = ({
  value,
  children,
}: {
  value: Dispatch<AuctionAction>;
  children: ReactNode;
}) => <AppDispatchContext.Provider value={value}>{children}</AppDispatchContext.Provider>;

export const useAppDispatch = (): Dispatch<AuctionAction> => {
  const dispatch = useContext(AppDispatchContext);
  if (!dispatch) {
    throw new Error('useAppDispatch must be used within an AppProvider');
  }
  return dispatch;
};
