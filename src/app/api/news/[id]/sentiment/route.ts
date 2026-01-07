import { NextRequest, NextResponse } from 'next/server';
import { analyzeSentiment } from '@/lib/api/news';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, content } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required for sentiment analysis' },
        { status: 400 }
      );
    }

    const sentiment = await analyzeSentiment(title, content);

    return NextResponse.json({
      articleId: id,
      ...sentiment,
    });
  } catch (error) {
    console.error('Error analyzing sentiment:', error);
    return NextResponse.json(
      { error: 'Failed to analyze sentiment' },
      { status: 500 }
    );
  }
}
