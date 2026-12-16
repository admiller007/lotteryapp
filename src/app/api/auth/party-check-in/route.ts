import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/server/firebaseAdmin';
import { errorResponse, HttpError, requireUser } from '@/lib/server/requestAuth';
import { toPublicUser, USERS } from '@/lib/server/users';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Marks the signed-in caller as "at the party". This is for people who open
// the party QR/link while already signed in: their browser never submits the
// PIN login form, so the login route never gets the chance to flip their
// status. The user id comes only from the verified Firebase ID token — any
// user id or status in the request body is ignored. Calling it when already
// at the party is a no-op success, so retries are safe.
export async function POST(request: Request) {
  try {
    const caller = await requireUser(request);

    const ref = getAdminDb().collection(USERS).doc(caller.uid);
    const snapshot = await ref.get();
    if (!snapshot.exists) throw new HttpError(404, 'Account not found. Please log in again.');

    if (snapshot.data()?.status !== 'at_party') {
      await ref.update({ status: 'at_party' });
    }

    const fresh = await ref.get();
    return NextResponse.json({ ok: true, status: 'at_party', user: toPublicUser(fresh.id, fresh.data()!) });
  } catch (error) {
    return errorResponse(error, 'Party check-in failed');
  }
}
