
"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useAppDispatch } from '@/context/AppDispatchContext';
import LotteryHero from '@/components/LotteryHero';
import PrizeGrid from "@/components/PrizeGrid";
import { Skeleton } from '@/components/ui/skeleton';
import { getPrizes, convertFirebasePrizeToAppPrize, getPrizeTiers, convertFirebasePrizeTierToAppTier } from '@/lib/firebaseService';
import { toast } from '@/hooks/use-toast';

export default function HomePage() {
  const { currentUser, isAdmin, isHydrated } = useAuth();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [loadingPrizes, setLoadingPrizes] = useState(false);

  // Load Firebase prizes and prize tiers on component mount
  useEffect(() => {
    const loadFirebaseData = async () => {
      setLoadingPrizes(true);
      try {
        // Load prizes and prize tiers in parallel
        const [firebasePrizes, firebasePrizeTiers] = await Promise.all([
          getPrizes(),
          getPrizeTiers()
        ]);

        // Convert and update prizes
        const appPrizes = firebasePrizes.map(convertFirebasePrizeToAppPrize);

        dispatch({
          type: 'SET_FIREBASE_PRIZES',
          payload: appPrizes
        });

        // Convert and update prize tiers
        const appPrizeTiers = firebasePrizeTiers.map(convertFirebasePrizeTierToAppTier);
        
        dispatch({
          type: 'SET_FIREBASE_PRIZE_TIERS',
          payload: appPrizeTiers
        });
        
        if (firebasePrizes.length > 0 || firebasePrizeTiers.length > 0) {
          toast({
            title: "Data Loaded",
            description: `Loaded ${firebasePrizes.length} prizes and ${firebasePrizeTiers.length} prize tiers from Firebase`
          });
        }
      } catch (error: any) {
        console.error('Error loading Firebase data:', error);
        toast({
          title: "Warning",
          description: "Could not load Firebase data, using cached data",
          variant: "destructive"
        });
      } finally {
        setLoadingPrizes(false);
      }
    };

    loadFirebaseData();
  }, [dispatch]);

  useEffect(() => {
    if (!isHydrated) return; // Wait until we know whether someone is signed in

    if (!currentUser) {
      router.push('/login');
    } else if (currentUser.status === 'inactive' && !isAdmin) {
      // Redirect inactive users to the inactive page (except for admin users)
      router.push('/inactive');
    }
  }, [currentUser, isAdmin, isHydrated, router]);

  if (!currentUser) {
    // Show a loading state or skeleton while checking auth / redirecting
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-8 w-1/2 mx-auto" />
          <Skeleton className="h-4 w-3/4 mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-96 rounded-lg" />)}
        </div>
      </div>
    );
  }

  const clearCacheAndReload = async () => {
    localStorage.removeItem('lotteryAppState');
    window.location.reload();
  };

  return (
    <section className="space-y-8">
      <LotteryHero
        compact
        title="Available Prizes"
        description="Put your tickets toward the prizes you’d like to win. You can win one prize."
      />
      {process.env.NODE_ENV === 'development' && (
        <div className="text-center">
          <button onClick={clearCacheAndReload} className="text-xs text-blue-600 underline">
            Clear Cache & Reload Firebase Prizes
          </button>
        </div>
      )}
      <PrizeGrid />
    </section>
  );
}
