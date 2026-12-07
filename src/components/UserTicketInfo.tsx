"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useAllocations } from "@/context/AllocationsContext";
import TicketStub from "./TicketStub";

export default function UserTicketInfo() {
  const { currentUser } = useAuth();
  const { remainingTickets } = useAllocations();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (!isHydrated || !currentUser) {
    return null; // Don't render during SSR or if no user is logged in
  }

  return (
    <TicketStub
      remaining={remainingTickets}
      total={currentUser.totalInitialTickets}
      seed={currentUser.id}
    />
  );
}
