import { NextRequest, NextResponse } from 'next/server';
import { getSignals } from '@/lib/services/signals';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ coinId: string }> }
) {
  try {
    const { coinId } = await params;

    if (!coinId) {
      return NextResponse.json(
        { error: 'Coin ID is required' },
        { status: 400 }
      );
    }

    const signals = await getSignals({ coinId, status: 'active', limit: 10 });

    return NextResponse.json(
      { signals, coinId },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching coin signals:', error);
    return NextResponse.json(
      { error: 'Failed to fetch signals for this coin' },
      { status: 500 }
    );
  }
}
