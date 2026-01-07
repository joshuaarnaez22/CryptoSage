import { NextResponse } from 'next/server';
import { getGlobalData } from '@/lib/api/coingecko';

export async function GET() {
  try {
    const globalData = await getGlobalData();

    return NextResponse.json(globalData, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error fetching global market data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch market data' },
      { status: 500 }
    );
  }
}
