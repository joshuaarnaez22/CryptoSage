import { NextRequest, NextResponse } from 'next/server';
import { getCoins } from '@/lib/api/coingecko';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('per_page') || '100', 10);

    // Validate parameters
    if (page < 1 || perPage < 1 || perPage > 250) {
      return NextResponse.json(
        { error: 'Invalid parameters. page must be >= 1, per_page must be 1-250.' },
        { status: 400 }
      );
    }

    const coins = await getCoins(page, perPage);

    return NextResponse.json(coins, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (error) {
    console.error('Error fetching coins:', error);
    return NextResponse.json(
      { error: 'Failed to fetch coins' },
      { status: 500 }
    );
  }
}
