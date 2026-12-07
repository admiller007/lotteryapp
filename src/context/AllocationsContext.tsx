"use client";
import { createContext, useContext, type ReactNode } from 'react';

export interface AllocationsContextValue {
  // The signed-in user's ticket allocations per prize (empty when logged out).
  allocatedTickets: Record<string, number>;
  // Tickets the signed-in user still has left to allocate (0 when logged out).
  remainingTickets: number;
}

const AllocationsContext = createContext<AllocationsContextValue | null>(null);

export const AllocationsProvider = ({
  value,
  children,
}: {
  value: AllocationsContextValue;
  children: ReactNode;
}) => <AllocationsContext.Provider value={value}>{children}</AllocationsContext.Provider>;

export const useAllocations = (): AllocationsContextValue => {
  const context = useContext(AllocationsContext);
  if (!context) {
    throw new Error('useAllocations must be used within an AppProvider');
  }
  return context;
};
