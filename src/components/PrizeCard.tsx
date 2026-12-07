
"use client";
import Image from 'next/image';
import type { Prize } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import TicketAllocator from './TicketAllocator';
import { useAuth } from '@/context/AuthContext';
import { usePrizes } from '@/context/PrizesContext';
import { useWinners } from '@/context/WinnersContext';
import { useLotterySettings } from '@/context/SettingsContext';
import { Trophy } from 'lucide-react';
import HoloCard, { HoloSeal } from './HoloCard';

interface PrizeCardProps {
  prize: Prize;
}

export default function PrizeCard({ prize }: PrizeCardProps) {
  const { currentUser } = useAuth();
  const { allUsers, prizeTiers } = usePrizes();
  const { winners } = useWinners();
  const { isAuctionOpen, allocationsOpen } = useLotterySettings();
  const canAllocate = isAuctionOpen && allocationsOpen;
  const myTicketsHere = currentUser?.allocatedTickets?.[prize.id] || 0;
  const prizeWinners = winners[prize.id] || [];
  const primaryWinnerId = prizeWinners[0];
  const winner = primaryWinnerId ? allUsers[primaryWinnerId] : null;
  const isCurrentUserWinner = currentUser ? prizeWinners.includes(currentUser.id) : false;
  const prizeTier = prize.tierId ? prizeTiers.find(tier => tier.id === prize.tierId) : null;
  // Check if the image URL is from an allowed domain for Next.js Image
  const isAllowedDomain = (url: string) => {
    try {
      const hostname = new URL(url).hostname;
      const allowedDomains = [
        'placehold.co',
        'gstatic.com',
        'accoladehc.com',
        'images.unsplash.com',
        'cdn.media.amplience.net',
        'www.jbl.com',
        'amazonaws.com',
        'cloudfront.net'
      ];

      return allowedDomains.some(domain =>
        hostname === domain ||
        hostname.endsWith('.' + domain) ||
        hostname.includes(domain)
      );
    } catch {
      return false;
    }
  };

  const imageUrl = prize.imageUrl || 'https://placehold.co/300x200.png';
  const useNextImage = isAllowedDomain(imageUrl);


  const card = (
    <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="p-0 relative">
        {useNextImage ? (
          <Image
            src={imageUrl}
            alt={prize.name}
            width={300}
            height={200}
            className="w-full h-auto object-contain"
            data-ai-hint="prize item"
          />
        ) : (
          <img
            src={imageUrl}
            alt={prize.name}
            className="w-full h-48 object-contain"
            data-ai-hint="prize item"
          />
        )}
        {isCurrentUserWinner && <HoloSeal label="You won" className="absolute top-3 right-3" />}
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <CardTitle className="text-xl font-headline">{prize.name}</CardTitle>
          {prizeTier && (
            <Badge 
              variant="outline" 
              className="text-xs" 
              style={{ 
                borderColor: prizeTier.color, 
                color: prizeTier.color,
                backgroundColor: `${prizeTier.color}10`
              }}
            >
              {prizeTier.name}
            </Badge>
          )}
        </div>
        <CardDescription className="text-sm text-muted-foreground mb-3">
          {prize.description}
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 border-t">
        {canAllocate && currentUser ? (
          <TicketAllocator prizeId={prize.id} />
        ) : prizeWinners.length > 0 ? (
          <div className={`flex items-center p-2 rounded-md w-full ${isCurrentUserWinner ? 'bg-success/20' : 'bg-secondary'}`}>
            <Trophy className={`h-5 w-5 mr-2 ${isCurrentUserWinner ? 'text-success' : 'text-primary'}`} />
            <span className="font-semibold">
              Winner{prizeWinners.length > 1 ? 's' : ''}: {prizeWinners
                .map(id => allUsers[id]?.name || 'Unknown')
                .join(', ')}
            </span>
          </div>
        ) : canAllocate && !currentUser ? (
           <p className="text-sm text-muted-foreground p-2 text-center w-full">Log in to allocate tickets.</p>
        ) : !allocationsOpen ? (
          <div className="text-sm text-muted-foreground p-2 rounded-md w-full bg-secondary text-center">
            Ticket allocation is closed.
            {currentUser && (
              <span className="block font-medium text-foreground">
                You have {myTicketsHere} ticket{myTicketsHere === 1 ? '' : 's'} on this prize.
              </span>
            )}
          </div>
        ) : (
          <div className="text-sm text-muted-foreground p-2 rounded-md w-full bg-secondary">
            No winner for this prize.
          </div>
        )}
      </CardFooter>
    </Card>
  );

  return isCurrentUserWinner ? <HoloCard>{card}</HoloCard> : card;
}
