import { NextRequest, NextResponse } from 'next/server';
import { getPriceHistory } from '@/lib/api/coingecko';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get('days') || '7', 10);

    if (!id) {
      return NextResponse.json(
        { error: 'Coin ID is required' },
        { status: 400 }
      );
    }

    // Validate days parameter
    const validDays = [1, 7, 14, 30, 90, 180, 365];
    if (!validDays.includes(days)) {
      return NextResponse.json(
        { error: `Invalid days parameter. Must be one of: ${validDays.join(', ')}` },
        { status: 400 }
      );
    }

    const history = await getPriceHistory(id, days);

    return NextResponse.json(history, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error fetching price history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch price history' },
      { status: 500 }
    );
  }
}
