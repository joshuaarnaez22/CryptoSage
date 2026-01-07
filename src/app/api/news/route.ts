import { NextRequest, NextResponse } from 'next/server';
import { getNews, getTrendingNews } from '@/lib/api/news';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const coinId = searchParams.get('coin') || undefined;
    const sentiment = searchParams.get('sentiment') as
      | 'positive'
      | 'negative'
      | 'neutral'
      | undefined;
    const trending = searchParams.get('trending') === 'true';
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    // Validate parameters
    if (limit < 1 || limit > 100) {
      return NextResponse.json(
        { error: 'Limit must be between 1 and 100' },
        { status: 400 }
      );
    }

    if (sentiment && !['positive', 'negative', 'neutral'].includes(sentiment)) {
      return NextResponse.json(
        { error: 'Invalid sentiment filter' },
        { status: 400 }
      );
    }

    // Get trending news if requested
    if (trending) {
      const articles = await getTrendingNews(limit);
      return NextResponse.json(
        { articles, total: articles.length, hasMore: false },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
          },
        }
      );
    }

    // Get filtered news
    const result = await getNews({ coinId, sentiment, limit, offset });

    return NextResponse.json(result, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    return NextResponse.json(
      { error: 'Failed to fetch news' },
      { status: 500 }
    );
  }
}
