import { completeJSON, SYSTEM_PROMPTS } from '@/lib/ai';
import { getFromCache, setInCache } from '@/lib/redis';
import type { NewsArticle } from '@/types';

// Environment flag to use mock data (useful for development/testing)
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

// Cache TTLs
const CACHE_TTL = {
  newsList: 300, // 5 minutes
  sentiment: 3600, // 1 hour (sentiment doesn't change)
};

// Sentiment analysis result type
interface SentimentAnalysis {
  score: number; // -1 to 1
  label: 'positive' | 'negative' | 'neutral';
  confidence: number;
  relatedCoins: string[];
  summary: string;
  keyPoints: string[];
}

// Analyze sentiment of a news article using AI (Claude with OpenAI fallback)
export async function analyzeSentiment(
  title: string,
  content?: string
): Promise<SentimentAnalysis> {
  const cacheKey = `sentiment:${Buffer.from(title).toString('base64').slice(0, 50)}`;

  const cached = await getFromCache<SentimentAnalysis>(cacheKey);
  if (cached) {
    return cached;
  }

  const prompt = `Analyze this crypto news article for market sentiment.

TITLE: ${title}
${content ? `CONTENT: ${content.slice(0, 1000)}` : ''}

Respond with JSON only:
{
  "score": <number from -1 (very bearish) to 1 (very bullish)>,
  "label": "positive" | "negative" | "neutral",
  "confidence": <0-100>,
  "relatedCoins": ["BTC", "ETH", ...],
  "summary": "<1-2 sentence summary>",
  "keyPoints": ["point1", "point2"]
}`;

  try {
    const { data } = await completeJSON<SentimentAnalysis>(
      [{ role: 'user', content: prompt }],
      { systemPrompt: SYSTEM_PROMPTS.sentiment, maxTokens: 500 }
    );

    await setInCache(cacheKey, data, CACHE_TTL.sentiment);

    return data;
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    // Return neutral sentiment on error
    return {
      score: 0,
      label: 'neutral',
      confidence: 0,
      relatedCoins: [],
      summary: title,
      keyPoints: [],
    };
  }
}

// Batch analyze multiple articles
export async function batchAnalyzeSentiment(
  articles: Array<{ title: string; content?: string }>
): Promise<SentimentAnalysis[]> {
  // Process in parallel with concurrency limit
  const results: SentimentAnalysis[] = [];
  const batchSize = 5;

  for (let i = 0; i < articles.length; i += batchSize) {
    const batch = articles.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map((article) => analyzeSentiment(article.title, article.content))
    );
    results.push(...batchResults);
  }

  return results;
}

// Generate market summary from multiple news articles
export async function generateMarketSummary(
  articles: NewsArticle[]
): Promise<{
  summary: string;
  overallSentiment: 'bullish' | 'bearish' | 'neutral';
  topStories: Array<{ title: string; impact: string }>;
  coinsToWatch: string[];
}> {
  const cacheKey = `market:summary:${Date.now().toString().slice(0, -5)}`; // Cache for ~100 seconds

  const cached = await getFromCache<{
    summary: string;
    overallSentiment: 'bullish' | 'bearish' | 'neutral';
    topStories: Array<{ title: string; impact: string }>;
    coinsToWatch: string[];
  }>(cacheKey);

  if (cached) {
    return cached;
  }

  const articlesText = articles
    .slice(0, 10)
    .map((a, i) => `${i + 1}. ${a.title} (${a.sentimentLabel || 'unknown'})`)
    .join('\n');

  const prompt = `Based on these crypto news headlines, provide a market summary:

${articlesText}

Respond with JSON only:
{
  "summary": "<2-3 sentence market overview>",
  "overallSentiment": "bullish" | "bearish" | "neutral",
  "topStories": [
    { "title": "<headline>", "impact": "<brief impact description>" }
  ],
  "coinsToWatch": ["BTC", "ETH", ...]
}`;

  try {
    const { data } = await completeJSON<{
      summary: string;
      overallSentiment: 'bullish' | 'bearish' | 'neutral';
      topStories: Array<{ title: string; impact: string }>;
      coinsToWatch: string[];
    }>(
      [{ role: 'user', content: prompt }],
      { systemPrompt: SYSTEM_PROMPTS.summarize, maxTokens: 600 }
    );

    await setInCache(cacheKey, data, 300);

    return data;
  } catch (error) {
    console.error('Market summary error:', error);
    return {
      summary: 'Unable to generate market summary at this time.',
      overallSentiment: 'neutral',
      topStories: [],
      coinsToWatch: [],
    };
  }
}

// Mock news data for development (CoinGecko free tier has limited news)
// In production, this would be replaced with real API calls
export function getMockNews(): NewsArticle[] {
  const now = new Date();

  return [
    {
      id: '1',
      title: 'Bitcoin ETF sees record inflows as institutional interest grows',
      summary:
        'Major asset managers report significant increases in Bitcoin ETF holdings, signaling growing institutional adoption.',
      aiSummary: null,
      url: '#',
      source: 'CryptoNews',
      imageUrl: null,
      publishedAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
      sentimentScore: 0.7,
      sentimentLabel: 'positive',
      importanceScore: 85,
      relatedCoins: ['bitcoin'],
    },
    {
      id: '2',
      title: 'Fed signals potential rate cuts, crypto markets react positively',
      summary:
        'Federal Reserve hints at possible interest rate reductions, boosting risk-on assets including cryptocurrencies.',
      aiSummary: null,
      url: '#',
      source: 'Bloomberg Crypto',
      imageUrl: null,
      publishedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
      sentimentScore: 0.6,
      sentimentLabel: 'positive',
      importanceScore: 90,
      relatedCoins: ['bitcoin', 'ethereum'],
    },
    {
      id: '3',
      title: 'Ethereum L2 adoption hits new milestone with 10M daily transactions',
      summary:
        'Layer 2 scaling solutions on Ethereum reach unprecedented transaction volumes, showcasing network growth.',
      aiSummary: null,
      url: '#',
      source: 'The Block',
      imageUrl: null,
      publishedAt: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
      sentimentScore: 0.5,
      sentimentLabel: 'positive',
      importanceScore: 75,
      relatedCoins: ['ethereum', 'arbitrum', 'optimism'],
    },
    {
      id: '4',
      title: 'Regulatory clarity expected for crypto in major markets',
      summary:
        'Several countries announce plans to introduce comprehensive cryptocurrency regulations by end of year.',
      aiSummary: null,
      url: '#',
      source: 'Reuters',
      imageUrl: null,
      publishedAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
      sentimentScore: 0.3,
      sentimentLabel: 'positive',
      importanceScore: 80,
      relatedCoins: ['bitcoin', 'ethereum', 'ripple'],
    },
    {
      id: '5',
      title: 'Solana network experiences brief congestion during high activity',
      summary:
        'Solana blockchain sees temporary slowdown as transaction volume spikes, raising concerns about scalability.',
      aiSummary: null,
      url: '#',
      source: 'Decrypt',
      imageUrl: null,
      publishedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
      sentimentScore: -0.3,
      sentimentLabel: 'negative',
      importanceScore: 65,
      relatedCoins: ['solana'],
    },
    {
      id: '6',
      title: 'DeFi total value locked reaches new yearly high',
      summary:
        'Decentralized finance protocols see increased deposits as yield farming opportunities expand.',
      aiSummary: null,
      url: '#',
      source: 'DeFi Pulse',
      imageUrl: null,
      publishedAt: new Date(now.getTime() - 16 * 60 * 60 * 1000).toISOString(),
      sentimentScore: 0.6,
      sentimentLabel: 'positive',
      importanceScore: 70,
      relatedCoins: ['ethereum', 'aave', 'uniswap'],
    },
    {
      id: '7',
      title: 'Major exchange announces new staking rewards program',
      summary:
        'Leading cryptocurrency exchange launches enhanced staking options with competitive APY rates.',
      aiSummary: null,
      url: '#',
      source: 'CoinDesk',
      imageUrl: null,
      publishedAt: new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString(),
      sentimentScore: 0.4,
      sentimentLabel: 'positive',
      importanceScore: 55,
      relatedCoins: ['ethereum', 'cardano', 'polkadot'],
    },
    {
      id: '8',
      title: 'Bitcoin mining difficulty reaches all-time high',
      summary:
        'Network hashrate continues to climb as mining operations expand globally despite energy concerns.',
      aiSummary: null,
      url: '#',
      source: 'Bitcoin Magazine',
      imageUrl: null,
      publishedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
      sentimentScore: 0.2,
      sentimentLabel: 'neutral',
      importanceScore: 60,
      relatedCoins: ['bitcoin'],
    },
  ];
}

// Get news with optional filters - uses CoinGecko data with AI sentiment
export async function getNews(options?: {
  coinId?: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  limit?: number;
  offset?: number;
}): Promise<{
  articles: NewsArticle[];
  total: number;
  hasMore: boolean;
}> {
  const { coinId, sentiment, limit = 20, offset = 0 } = options || {};

  // Use mock data if enabled via environment variable
  if (USE_MOCK_DATA) {
    let articles = getMockNews();

    if (coinId) {
      articles = articles.filter((a) =>
        a.relatedCoins.some((coin) => coin.toLowerCase() === coinId.toLowerCase())
      );
    }
    if (sentiment) {
      articles = articles.filter((a) => a.sentimentLabel === sentiment);
    }

    const total = articles.length;
    return {
      articles: articles.slice(offset, offset + limit),
      total,
      hasMore: offset + limit < total,
    };
  }

  const cacheKey = `news:list:${coinId || 'all'}:${sentiment || 'all'}:${limit}:${offset}`;

  const cached = await getFromCache<{
    articles: NewsArticle[];
    total: number;
    hasMore: boolean;
  }>(cacheKey);

  if (cached) {
    return cached;
  }

  // Import CoinGecko functions
  const { getCoins, getTrendingCoins } = await import('@/lib/api/coingecko');

  const articles: NewsArticle[] = [];
  const now = new Date();

  try {
    // Get trending coins and top movers to generate news-like insights
    const [trendingCoins, topCoins] = await Promise.all([
      getTrendingCoins(),
      getCoins(1, 20),
    ]);

    // Generate news from trending coins
    for (const coin of trendingCoins.slice(0, 5)) {
      const coinData = topCoins.find((c) => c.id === coin.id);
      const changePercent = coinData?.priceChangePercentage24h || 0;
      const isPositive = changePercent >= 0;

      const article: NewsArticle = {
        id: `trending-${coin.id}-${Date.now()}`,
        title: `${coin.name} (${coin.symbol}) trending on CoinGecko`,
        summary: `${coin.name} is currently trending with ${coinData ? `a ${isPositive ? '+' : ''}${changePercent.toFixed(2)}% price change in the last 24 hours` : 'high search interest'}.`,
        aiSummary: null,
        url: `https://www.coingecko.com/en/coins/${coin.id}`,
        source: 'CoinGecko Trending',
        imageUrl: coin.image,
        publishedAt: new Date(now.getTime() - Math.random() * 3600000).toISOString(),
        sentimentScore: isPositive ? 0.5 : -0.3,
        sentimentLabel: isPositive ? 'positive' : changePercent < -5 ? 'negative' : 'neutral',
        importanceScore: 70 + (10 - coin.score) * 3,
        relatedCoins: [coin.id],
      };

      if (!coinId || coin.id === coinId) {
        articles.push(article);
      }
    }

    // Generate news from top movers (biggest price changes)
    const topMovers = [...topCoins]
      .sort((a, b) => Math.abs(b.priceChangePercentage24h || 0) - Math.abs(a.priceChangePercentage24h || 0))
      .slice(0, 8);

    for (const coin of topMovers) {
      const change = coin.priceChangePercentage24h || 0;
      const isPositive = change >= 0;
      const magnitude = Math.abs(change);

      let title: string;
      let summary: string;

      if (magnitude > 10) {
        title = `${coin.name} ${isPositive ? 'surges' : 'plunges'} ${magnitude.toFixed(1)}% in 24 hours`;
        summary = `${coin.symbol} has seen significant ${isPositive ? 'gains' : 'losses'}, moving from recent levels to $${coin.currentPrice.toLocaleString()}. Trading volume stands at $${(coin.totalVolume / 1e9).toFixed(2)}B.`;
      } else if (magnitude > 5) {
        title = `${coin.name} ${isPositive ? 'gains' : 'drops'} ${magnitude.toFixed(1)}% amid market activity`;
        summary = `${coin.symbol} is ${isPositive ? 'up' : 'down'} ${magnitude.toFixed(2)}% in the last 24 hours, currently trading at $${coin.currentPrice.toLocaleString()}.`;
      } else {
        title = `${coin.name} holds steady with ${isPositive ? '+' : ''}${change.toFixed(2)}% change`;
        summary = `${coin.symbol} showing ${magnitude < 2 ? 'low volatility' : 'moderate movement'} at $${coin.currentPrice.toLocaleString()} with market cap of $${(coin.marketCap / 1e9).toFixed(2)}B.`;
      }

      const article: NewsArticle = {
        id: `mover-${coin.id}-${Date.now()}`,
        title,
        summary,
        aiSummary: null,
        url: `https://www.coingecko.com/en/coins/${coin.id}`,
        source: 'CoinGecko Market Data',
        imageUrl: coin.image,
        publishedAt: new Date(now.getTime() - Math.random() * 7200000).toISOString(),
        sentimentScore: isPositive ? Math.min(change / 20, 1) : Math.max(change / 20, -1),
        sentimentLabel: magnitude > 5 ? (isPositive ? 'positive' : 'negative') : 'neutral',
        importanceScore: Math.min(50 + magnitude * 3, 95),
        relatedCoins: [coin.id],
      };

      if (!coinId || coin.id === coinId) {
        // Avoid duplicates
        if (!articles.some((a) => a.relatedCoins[0] === coin.id)) {
          articles.push(article);
        }
      }
    }
  } catch (error) {
    console.error('Error fetching news from CoinGecko:', error);
  }

  // Filter by sentiment if specified
  let filteredArticles = articles;
  if (sentiment) {
    filteredArticles = articles.filter((a) => a.sentimentLabel === sentiment);
  }

  // Sort by importance and recency
  filteredArticles.sort((a, b) => {
    const scoreA = (a.importanceScore || 0) + (new Date(a.publishedAt).getTime() / 1e10);
    const scoreB = (b.importanceScore || 0) + (new Date(b.publishedAt).getTime() / 1e10);
    return scoreB - scoreA;
  });

  const total = filteredArticles.length;
  const paginatedArticles = filteredArticles.slice(offset, offset + limit);

  const result = {
    articles: paginatedArticles,
    total,
    hasMore: offset + limit < total,
  };

  await setInCache(cacheKey, result, CACHE_TTL.newsList);

  return result;
}

// Get news for a specific coin
export async function getCoinNews(coinId: string): Promise<NewsArticle[]> {
  const { articles } = await getNews({ coinId, limit: 10 });
  return articles;
}

// Get trending/important news
export async function getTrendingNews(limit = 5): Promise<NewsArticle[]> {
  const { articles } = await getNews({ limit: 20 });

  // Sort by importance score and return top items
  return articles
    .sort((a, b) => (b.importanceScore || 0) - (a.importanceScore || 0))
    .slice(0, limit);
}
