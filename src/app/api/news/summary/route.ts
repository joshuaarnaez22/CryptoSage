import { NextResponse } from 'next/server';
import { getNews, generateMarketSummary } from '@/lib/api/news';

export async function GET() {
  try {
    // Get recent news articles
    const { articles } = await getNews({ limit: 10 });

    // Generate AI-powered market summary
    const summary = await generateMarketSummary(articles);

    return NextResponse.json(summary, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error generating market summary:', error);
    return NextResponse.json(
      { error: 'Failed to generate market summary' },
      { status: 500 }
    );
  }
}
