
"use client";
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Settings, LogIn, LogOut, UserCircle, ShieldCheck, Trophy, Camera, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import UserTicketInfo from './UserTicketInfo';
import { useAppContext } from '@/context/AppContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AppHeader() {
  const { state, logout, isAdmin } = useAppContext();
  const { currentUser } = state;
  const router = useRouter();
  const pathname = usePathname();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="container mx-auto flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#25182d] px-2 py-2 text-white shadow-lg min-[360px]:px-3 sm:gap-3 sm:px-5 sm:py-3">
        <Link href="/" className="flex min-w-0 items-center gap-1.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb098] min-[360px]:gap-2 sm:gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-[0.65rem] bg-[#ffb098] text-[#371c30] min-[360px]:size-8 sm:size-10">
            <Heart aria-hidden="true" className="size-4 fill-current sm:size-5" />
          </span>
          <span className="truncate font-headline text-xs font-bold tracking-tight min-[360px]:text-sm sm:text-xl">ACCO-LOTTERY</span>
        </Link>
        <div className="flex shrink-0 items-center gap-1 sm:gap-4">
          {isHydrated && (
            <Button asChild variant="ghost" className="px-2 text-white hover:bg-white/10 hover:text-white sm:px-4">
              <Link href="/winners">
                <Trophy aria-hidden="true" className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Winners</span>
              </Link>
            </Button>
          )}
          {isHydrated && currentUser ? (
            <>
              <UserTicketInfo />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button aria-label="My account" variant="ghost" className="flex items-center gap-2 px-1 text-white hover:bg-white/10 hover:text-white sm:px-4">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={currentUser.profilePictureUrl || ''} />
                      <AvatarFallback className="bg-primary-foreground text-primary">
                        <UserCircle className="h-6 w-6" />
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline">{currentUser.firstName}</span>
                    {isAdmin && <ShieldCheck className="h-5 w-5 text-warning" aria-label="Administrator"/>}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>My Account {isAdmin && "(Admin)"}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => router.push('/profile-picture')}>
                    <Camera className="mr-2 h-4 w-4" />
                    <span>Profile Picture</span>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => router.push('/admin')}>
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Admin Panel</span>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleLogout} className="text-red-500 focus:text-red-500 focus:bg-red-500/10">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : isHydrated && pathname !== '/login' ? (
            <Button asChild variant="secondary">
              <Link href="/login">
                <LogIn aria-hidden="true" className="h-4 w-4" /> Sign in
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
