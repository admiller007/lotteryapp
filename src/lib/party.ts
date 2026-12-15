// Two separate parties share this app: Waterloo has its own party and prizes,
// and every other facility goes to the corporate party. Each prize belongs to
// one party, and a user's facility decides which party's prizes they see.

export type PartyId = 'waterloo' | 'corporate';

export const PARTY_IDS: PartyId[] = ['waterloo', 'corporate'];

export const PARTY_LABELS: Record<PartyId, string> = {
  waterloo: 'Waterloo Party',
  corporate: 'Corporate Party',
};

// Prizes saved before parties existed belong to the corporate party.
export const DEFAULT_PARTY: PartyId = 'corporate';

export const normalizeParty = (value: unknown): PartyId =>
  value === 'waterloo' || value === 'corporate' ? value : DEFAULT_PARTY;

export const partyForFacility = (facilityName?: string | null): PartyId =>
  (facilityName || '').toLowerCase().includes('waterloo') ? 'waterloo' : 'corporate';

export const prizeParty = (prize: { party?: unknown }): PartyId => normalizeParty(prize.party);
