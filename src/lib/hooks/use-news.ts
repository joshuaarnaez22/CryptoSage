'use client';

import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import type { NewsArticle } from '@/types';

// Query keys
export const newsKeys = {
  all: ['news'] as const,
  lists: () => [...newsKeys.all, 'list'] as const,
  list: (filters: {
    coinId?: string;
    sentiment?: string;
  }) => [...newsKeys.lists(), filters] as const,
  trending: () => [...newsKeys.all, 'trending'] as const,
  summary: () => [...newsKeys.all, 'summary'] as const,
  detail: (id: string) => [...newsKeys.all, 'detail', id] as const,
};

// Types
interface NewsResponse {
  articles: NewsArticle[];
  total: number;
  hasMore: boolean;
}

interface MarketSummary {
  summary: string;
  overallSentiment: 'bullish' | 'bearish' | 'neutral';
  topStories: Array<{ title: string; impact: string }>;
  coinsToWatch: string[];
}

// Fetch news with filters
async function fetchNews(options?: {
  coinId?: string;
  sentiment?: string;
  limit?: number;
  offset?: number;
}): Promise<NewsResponse> {
  const params = new URLSearchParams();

  if (options?.coinId) params.set('coin', options.coinId);
  if (options?.sentiment) params.set('sentiment', options.sentiment);
  if (options?.limit) params.set('limit', options.limit.toString());
  if (options?.offset) params.set('offset', options.offset.toString());

  const response = await fetch(`/api/news?${params}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch news');
  }

  return response.json();
}

// Fetch trending news
async function fetchTrendingNews(limit = 5): Promise<NewsResponse> {
  const response = await fetch(`/api/news?trending=true&limit=${limit}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch trending news');
  }

  return response.json();
}

// Fetch market summary
async function fetchMarketSummary(): Promise<MarketSummary> {
  const response = await fetch('/api/news/summary');

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch market summary');
  }

  return response.json();
}

// Hook to get news with filters
export function useNews(options?: {
  coinId?: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  limit?: number;
}) {
  return useQuery({
    queryKey: newsKeys.list({
      coinId: options?.coinId,
      sentiment: options?.sentiment,
    }),
    queryFn: () => fetchNews(options),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook for infinite scroll news
export function useInfiniteNews(options?: {
  coinId?: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  limit?: number;
}) {
  const limit = options?.limit || 20;

  return useInfiniteQuery({
    queryKey: newsKeys.list({
      coinId: options?.coinId,
      sentiment: options?.sentiment,
    }),
    queryFn: ({ pageParam = 0 }) =>
      fetchNews({
        ...options,
        limit,
        offset: pageParam,
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined;
      return allPages.length * limit;
    },
    initialPageParam: 0,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook for trending news
export function useTrendingNews(limit = 5) {
  return useQuery({
    queryKey: newsKeys.trending(),
    queryFn: () => fetchTrendingNews(limit),
    staleTime: 5 * 60 * 1000,
  });
}

// Hook for AI-generated market summary
export function useMarketSummary() {
  return useQuery({
    queryKey: newsKeys.summary(),
    queryFn: fetchMarketSummary,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook for coin-specific news
export function useCoinNews(coinId: string) {
  return useQuery({
    queryKey: newsKeys.list({ coinId }),
    queryFn: () => fetchNews({ coinId, limit: 10 }),
    enabled: !!coinId,
    staleTime: 5 * 60 * 1000,
  });
}
