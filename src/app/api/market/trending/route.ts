import { NextResponse } from 'next/server';
import { getTrendingCoins } from '@/lib/api/coingecko';

export async function GET() {
  try {
    const trending = await getTrendingCoins();

    return NextResponse.json(trending, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error fetching trending coins:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trending coins' },
      { status: 500 }
    );
  }
}
