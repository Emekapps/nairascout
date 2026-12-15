import { NextRequest, NextResponse } from 'next/server';
import { checkListingAvailabilityForCheckout } from '@/lib/nairascout-store';

export const dynamic = 'force-dynamic';

// NS-PRD9-011: Live authoritative listing availability & price revalidation prior to checkout
export async function GET(req: NextRequest) {
  const listingId = (req.nextUrl.searchParams.get('listingId') || '').trim();
  if (!listingId) {
    return NextResponse.json({ error: 'listingId is required.' }, { status: 400 });
  }

  try {
    const result = await checkListingAvailabilityForCheckout(listingId);
    if (!result) {
      return NextResponse.json({ error: 'Listing not found.' }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error('[GET /api/marketplace/availability] Failed:', err);
    return NextResponse.json({ error: 'Could not validate product availability.' }, { status: 500 });
  }
}
