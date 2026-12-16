export const PARTY_CHECKIN_FLAG_KEY = 'partyCheckInIntent';
export const PARTY_CHECKIN_QUERY_KEY = 'status';
export const PARTY_CHECKIN_QUERY_VALUE = 'at_party';
// Fired in the browser when the party intent flag is set after the app has
// already loaded (e.g. someone already signed in opens the party link), so
// AppProvider can consume it without waiting for a reload or a fresh login.
export const PARTY_CHECKIN_INTENT_EVENT = 'lottery:party-checkin-intent';

export function hasPartyCheckInIntent(): boolean {
  try {
    return typeof window !== 'undefined' && localStorage.getItem(PARTY_CHECKIN_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setPartyCheckInIntent() {
  try {
    localStorage.setItem(PARTY_CHECKIN_FLAG_KEY, 'true');
  } catch {
    // storage unavailable
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(PARTY_CHECKIN_INTENT_EVENT));
  }
}

export function clearPartyCheckInIntent() {
  try {
    localStorage.removeItem(PARTY_CHECKIN_FLAG_KEY);
  } catch {
    // storage unavailable
  }
}
