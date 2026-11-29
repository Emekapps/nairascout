import { NextResponse } from 'next/server';
import { getNigerianLgas, getNigerianStates } from '@/lib/nairascout-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [states, lgas] = await Promise.all([getNigerianStates(), getNigerianLgas()]);
    return NextResponse.json({ states, lgas });
  } catch (err) {
    console.error('[GET /api/states] Failed:', err);
    return NextResponse.json(
      { error: 'Could not load Nigerian states.' },
      { status: 500 }
    );
  }
}
