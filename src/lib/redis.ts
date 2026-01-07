import { Redis } from '@upstash/redis';

// Initialize Redis client
// Uses UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN from environment
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Cache helper functions
export async function getFromCache<T>(key: string): Promise<T | null> {
  try {
    const data = await redis.get<T>(key);
    return data;
  } catch (error) {
    console.error('Redis get error:', error);
    return null;
  }
}

export async function setInCache<T>(
  key: string,
  value: T,
  expirationSeconds?: number
): Promise<void> {
  try {
    if (expirationSeconds) {
      await redis.set(key, value, { ex: expirationSeconds });
    } else {
      await redis.set(key, value);
    }
  } catch (error) {
    console.error('Redis set error:', error);
  }
}

export async function deleteFromCache(key: string): Promise<void> {
  try {
    await redis.del(key);
  } catch (error) {
    console.error('Redis delete error:', error);
  }
}

export async function invalidateCachePattern(pattern: string): Promise<void> {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    console.error('Redis invalidate error:', error);
  }
}

// Cache key generators
export const cacheKeys = {
  coinList: (page: number, perPage: number) => `coins:list:${page}:${perPage}`,
  coinDetail: (id: string) => `coins:detail:${id}`,
  coinPrices: (ids: string[]) => `coins:prices:${ids.sort().join(',')}`,
  globalData: () => 'global:data',
  news: (page: number) => `news:page:${page}`,
  signals: (coinId?: string) => coinId ? `signals:coin:${coinId}` : 'signals:all',
};
