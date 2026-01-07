import { NextRequest, NextResponse } from 'next/server';
import { getSignals } from '@/lib/services/signals';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const coinId = searchParams.get('coin') || undefined;
    const type = searchParams.get('type') as 'entry' | 'exit' | 'hold' | undefined;
    const status = searchParams.get('status') as 'active' | 'expired' | undefined;
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    // Validate parameters
    if (type && !['entry', 'exit', 'hold'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid type filter' },
        { status: 400 }
      );
    }

    if (limit < 1 || limit > 100) {
      return NextResponse.json(
        { error: 'Limit must be between 1 and 100' },
        { status: 400 }
      );
    }

    const signals = await getSignals({ coinId, type, status, limit });

    return NextResponse.json(
      { signals, total: signals.length },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching signals:', error);
    return NextResponse.json(
      { error: 'Failed to fetch signals' },
      { status: 500 }
    );
  }
}
