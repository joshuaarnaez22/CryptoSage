import { getFromCache, setInCache, cacheKeys } from '@/lib/redis';
import type { Coin, NewsArticle } from '@/types';

const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';
const API_KEY = process.env.COINGECKO_API_KEY;

// Cache TTLs (in seconds)
const CACHE_TTL = {
  coinList: 60, // 1 minute
  coinDetail: 30, // 30 seconds
  globalData: 300, // 5 minutes
  trending: 300, // 5 minutes
  news: 600, // 10 minutes
  priceHistory: 300, // 5 minutes
};

// Rate limit tracking
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1200; // CoinGecko free tier: ~50 calls/min

async function rateLimitedFetch(url: string, options?: RequestInit): Promise<Response> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;

  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise((resolve) =>
      setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest)
    );
  }

  lastRequestTime = Date.now();

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (API_KEY) {
    headers['x-cg-demo-api-key'] = API_KEY;
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...options?.headers,
    },
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
    throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
  }

  return response;
}

// Transform CoinGecko market data to our Coin type
function transformCoinData(coin: Record<string, unknown>): Coin {
  return {
    id: coin.id as string,
    symbol: (coin.symbol as string).toUpperCase(),
    name: coin.name as string,
    image: coin.image as string,
    currentPrice: coin.current_price as number,
    marketCap: coin.market_cap as number,
    marketCapRank: coin.market_cap_rank as number,
    totalVolume: coin.total_volume as number,
    priceChange24h: coin.price_change_24h as number,
    priceChangePercentage24h: coin.price_change_percentage_24h as number,
    circulatingSupply: coin.circulating_supply as number,
    totalSupply: (coin.total_supply as number) || null,
    ath: coin.ath as number,
    athDate: coin.ath_date as string,
    atl: coin.atl as number,
    atlDate: coin.atl_date as string,
    lastUpdated: coin.last_updated as string,
  };
}

// Get paginated list of coins with market data
export async function getCoins(page = 1, perPage = 100): Promise<Coin[]> {
  const cacheKey = cacheKeys.coinList(page, perPage);

  // Try cache first
  const cached = await getFromCache<Coin[]>(cacheKey);
  if (cached) {
    return cached;
  }

  const params = new URLSearchParams({
    vs_currency: 'usd',
    order: 'market_cap_desc',
    per_page: perPage.toString(),
    page: page.toString(),
    sparkline: 'false',
    price_change_percentage: '1h,24h,7d',
  });

  const response = await rateLimitedFetch(
    `${COINGECKO_BASE_URL}/coins/markets?${params}`
  );

  const data = await response.json();
  const coins = data.map(transformCoinData);

  // Cache the result
  await setInCache(cacheKey, coins, CACHE_TTL.coinList);

  return coins;
}

// Get detailed coin information
export async function getCoinById(id: string): Promise<CoinDetail> {
  const cacheKey = cacheKeys.coinDetail(id);

  const cached = await getFromCache<CoinDetail>(cacheKey);
  if (cached) {
    return cached;
  }

  const params = new URLSearchParams({
    localization: 'false',
    tickers: 'false',
    market_data: 'true',
    community_data: 'false',
    developer_data: 'false',
    sparkline: 'true',
  });

  const response = await rateLimitedFetch(
    `${COINGECKO_BASE_URL}/coins/${id}?${params}`
  );

  const data = await response.json();

  const coinDetail: CoinDetail = {
    id: data.id,
    symbol: data.symbol.toUpperCase(),
    name: data.name,
    description: data.description?.en || null,
    image: data.image?.large || data.image?.small || '',
    categories: data.categories || [],
    links: {
      homepage: data.links?.homepage?.[0] || null,
      twitter: data.links?.twitter_screen_name
        ? `https://twitter.com/${data.links.twitter_screen_name}`
        : null,
      reddit: data.links?.subreddit_url || null,
      github: data.links?.repos_url?.github?.[0] || null,
    },
    marketData: {
      currentPrice: data.market_data?.current_price?.usd || 0,
      marketCap: data.market_data?.market_cap?.usd || 0,
      marketCapRank: data.market_cap_rank || 0,
      totalVolume: data.market_data?.total_volume?.usd || 0,
      high24h: data.market_data?.high_24h?.usd || 0,
      low24h: data.market_data?.low_24h?.usd || 0,
      priceChange24h: data.market_data?.price_change_24h || 0,
      priceChangePercentage24h: data.market_data?.price_change_percentage_24h || 0,
      priceChangePercentage7d: data.market_data?.price_change_percentage_7d || 0,
      priceChangePercentage30d: data.market_data?.price_change_percentage_30d || 0,
      circulatingSupply: data.market_data?.circulating_supply || 0,
      totalSupply: data.market_data?.total_supply || null,
      maxSupply: data.market_data?.max_supply || null,
      ath: data.market_data?.ath?.usd || 0,
      athDate: data.market_data?.ath_date?.usd || null,
      athChangePercentage: data.market_data?.ath_change_percentage?.usd || 0,
      atl: data.market_data?.atl?.usd || 0,
      atlDate: data.market_data?.atl_date?.usd || null,
      atlChangePercentage: data.market_data?.atl_change_percentage?.usd || 0,
    },
    sparkline7d: data.market_data?.sparkline_7d?.price || [],
    lastUpdated: data.last_updated,
  };

  await setInCache(cacheKey, coinDetail, CACHE_TTL.coinDetail);

  return coinDetail;
}

// Get global market data
export async function getGlobalData(): Promise<GlobalMarketData> {
  const cacheKey = cacheKeys.globalData();

  const cached = await getFromCache<GlobalMarketData>(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await rateLimitedFetch(`${COINGECKO_BASE_URL}/global`);
  const data = await response.json();

  const globalData: GlobalMarketData = {
    totalMarketCap: data.data?.total_market_cap?.usd || 0,
    totalVolume: data.data?.total_volume?.usd || 0,
    marketCapPercentage: {
      btc: data.data?.market_cap_percentage?.btc || 0,
      eth: data.data?.market_cap_percentage?.eth || 0,
    },
    marketCapChangePercentage24h:
      data.data?.market_cap_change_percentage_24h_usd || 0,
    activeCryptocurrencies: data.data?.active_cryptocurrencies || 0,
    markets: data.data?.markets || 0,
    updatedAt: data.data?.updated_at || Date.now(),
  };

  await setInCache(cacheKey, globalData, CACHE_TTL.globalData);

  return globalData;
}

// Get trending coins
export async function getTrendingCoins(): Promise<TrendingCoin[]> {
  const cacheKey = 'trending:coins';

  const cached = await getFromCache<TrendingCoin[]>(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await rateLimitedFetch(`${COINGECKO_BASE_URL}/search/trending`);
  const data = await response.json();

  const trending: TrendingCoin[] = (data.coins || []).map(
    (item: { item: Record<string, unknown> }) => ({
      id: item.item.id as string,
      symbol: (item.item.symbol as string).toUpperCase(),
      name: item.item.name as string,
      image: item.item.small as string,
      marketCapRank: item.item.market_cap_rank as number,
      score: item.item.score as number,
    })
  );

  await setInCache(cacheKey, trending, CACHE_TTL.trending);

  return trending;
}

// Get price history (for charts)
export async function getPriceHistory(
  coinId: string,
  days: number = 7
): Promise<PriceHistoryPoint[]> {
  const cacheKey = `price:history:${coinId}:${days}`;

  const cached = await getFromCache<PriceHistoryPoint[]>(cacheKey);
  if (cached) {
    return cached;
  }

  const params = new URLSearchParams({
    vs_currency: 'usd',
    days: days.toString(),
  });

  const response = await rateLimitedFetch(
    `${COINGECKO_BASE_URL}/coins/${coinId}/market_chart?${params}`
  );

  const data = await response.json();

  const history: PriceHistoryPoint[] = (data.prices || []).map(
    (point: [number, number]) => ({
      timestamp: point[0],
      price: point[1],
    })
  );

  await setInCache(cacheKey, history, CACHE_TTL.priceHistory);

  return history;
}

// Search coins
export async function searchCoins(query: string): Promise<CoinSearchResult[]> {
  if (!query || query.length < 2) {
    return [];
  }

  const cacheKey = `search:${query.toLowerCase()}`;

  const cached = await getFromCache<CoinSearchResult[]>(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await rateLimitedFetch(
    `${COINGECKO_BASE_URL}/search?query=${encodeURIComponent(query)}`
  );

  const data = await response.json();

  const results: CoinSearchResult[] = (data.coins || [])
    .slice(0, 10)
    .map((coin: Record<string, unknown>) => ({
      id: coin.id as string,
      symbol: (coin.symbol as string).toUpperCase(),
      name: coin.name as string,
      image: coin.large as string,
      marketCapRank: coin.market_cap_rank as number | null,
    }));

  await setInCache(cacheKey, results, 300); // 5 min cache for search

  return results;
}

// Get news from CoinGecko status updates (limited on free tier)
export async function getCoinNews(coinId?: string): Promise<NewsArticle[]> {
  const cacheKey = coinId ? `news:coin:${coinId}` : 'news:general';

  const cached = await getFromCache<NewsArticle[]>(cacheKey);
  if (cached) {
    return cached;
  }

  // CoinGecko doesn't have a dedicated news endpoint on free tier
  // We'll use status updates for specific coins when available
  if (coinId) {
    try {
      const response = await rateLimitedFetch(
        `${COINGECKO_BASE_URL}/coins/${coinId}/status_updates`
      );
      const data = await response.json();

      const news: NewsArticle[] = (data.status_updates || []).map(
        (update: Record<string, unknown>, index: number) => ({
          id: `${coinId}-${index}-${Date.now()}`,
          title: ((update.project as Record<string, unknown>)?.name || coinId) + ' Update',
          summary: update.description as string,
          aiSummary: null,
          url: '#',
          source: 'CoinGecko',
          imageUrl: ((update.project as Record<string, unknown>)?.image as Record<string, unknown>)?.small as string || null,
          publishedAt: update.created_at as string,
          sentimentScore: null,
          sentimentLabel: null,
          importanceScore: null,
          relatedCoins: [coinId],
        })
      );

      await setInCache(cacheKey, news, CACHE_TTL.news);
      return news;
    } catch {
      // Status updates might not be available for all coins
      return [];
    }
  }

  // For general news, return empty array as CoinGecko free tier doesn't provide this
  return [];
}

// Types for CoinGecko responses
export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  description: string | null;
  image: string;
  categories: string[];
  links: {
    homepage: string | null;
    twitter: string | null;
    reddit: string | null;
    github: string | null;
  };
  marketData: {
    currentPrice: number;
    marketCap: number;
    marketCapRank: number;
    totalVolume: number;
    high24h: number;
    low24h: number;
    priceChange24h: number;
    priceChangePercentage24h: number;
    priceChangePercentage7d: number;
    priceChangePercentage30d: number;
    circulatingSupply: number;
    totalSupply: number | null;
    maxSupply: number | null;
    ath: number;
    athDate: string | null;
    athChangePercentage: number;
    atl: number;
    atlDate: string | null;
    atlChangePercentage: number;
  };
  sparkline7d: number[];
  lastUpdated: string;
}

export interface GlobalMarketData {
  totalMarketCap: number;
  totalVolume: number;
  marketCapPercentage: {
    btc: number;
    eth: number;
  };
  marketCapChangePercentage24h: number;
  activeCryptocurrencies: number;
  markets: number;
  updatedAt: number;
}

export interface TrendingCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  marketCapRank: number;
  score: number;
}

export interface PriceHistoryPoint {
  timestamp: number;
  price: number;
}

export interface CoinSearchResult {
  id: string;
  symbol: string;
  name: string;
  image: string;
  marketCapRank: number | null;
}
