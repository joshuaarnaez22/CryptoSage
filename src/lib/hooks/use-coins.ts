'use client';

import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import type { Coin } from '@/types';
import type {
  CoinDetail,
  GlobalMarketData,
  TrendingCoin,
  PriceHistoryPoint,
  CoinSearchResult,
} from '@/lib/api/coingecko';

// Query keys for cache management
export const coinKeys = {
  all: ['coins'] as const,
  lists: () => [...coinKeys.all, 'list'] as const,
  list: (params: { page?: number; perPage?: number }) =>
    [...coinKeys.lists(), params] as const,
  details: () => [...coinKeys.all, 'detail'] as const,
  detail: (id: string) => [...coinKeys.details(), id] as const,
  history: (id: string, days: number) =>
    [...coinKeys.detail(id), 'history', days] as const,
  market: () => ['market'] as const,
  trending: () => ['trending'] as const,
  search: (query: string) => ['search', query] as const,
};

// Fetch coin list from our API
async function fetchCoins(page = 1, perPage = 100): Promise<Coin[]> {
  const params = new URLSearchParams({
    page: page.toString(),
    per_page: perPage.toString(),
  });

  const response = await fetch(`/api/coins?${params}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch coins');
  }

  return response.json();
}

// Fetch single coin details
async function fetchCoinById(id: string): Promise<CoinDetail> {
  const response = await fetch(`/api/coins/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `Failed to fetch coin: ${id}`);
  }

  return response.json();
}

// Fetch price history
async function fetchPriceHistory(
  id: string,
  days: number
): Promise<PriceHistoryPoint[]> {
  const response = await fetch(`/api/coins/${id}/history?days=${days}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch price history');
  }

  return response.json();
}

// Fetch global market data
async function fetchGlobalData(): Promise<GlobalMarketData> {
  const response = await fetch('/api/market');

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch market data');
  }

  return response.json();
}

// Fetch trending coins
async function fetchTrending(): Promise<TrendingCoin[]> {
  const response = await fetch('/api/market/trending');

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch trending coins');
  }

  return response.json();
}

// Search coins
async function searchCoins(query: string): Promise<CoinSearchResult[]> {
  if (!query || query.length < 2) return [];

  const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to search coins');
  }

  return response.json();
}

// Hook to get paginated coin list
export function useCoins(page = 1, perPage = 100) {
  return useQuery({
    queryKey: coinKeys.list({ page, perPage }),
    queryFn: () => fetchCoins(page, perPage),
    staleTime: 60 * 1000, // 1 minute
  });
}

// Hook for infinite scroll coin list
export function useInfiniteCoins(perPage = 50) {
  return useInfiniteQuery({
    queryKey: coinKeys.lists(),
    queryFn: ({ pageParam = 1 }) => fetchCoins(pageParam, perPage),
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.length === perPage ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 60 * 1000,
  });
}

// Hook to get single coin details
export function useCoin(id: string) {
  return useQuery({
    queryKey: coinKeys.detail(id),
    queryFn: () => fetchCoinById(id),
    enabled: !!id,
    staleTime: 30 * 1000, // 30 seconds
  });
}

// Hook to get price history
export function usePriceHistory(id: string, days: number = 7) {
  return useQuery({
    queryKey: coinKeys.history(id, days),
    queryFn: () => fetchPriceHistory(id, days),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook to get global market data
export function useGlobalMarketData() {
  return useQuery({
    queryKey: coinKeys.market(),
    queryFn: fetchGlobalData,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook to get trending coins
export function useTrendingCoins() {
  return useQuery({
    queryKey: coinKeys.trending(),
    queryFn: fetchTrending,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook for coin search with debounce
export function useCoinSearch(query: string) {
  return useQuery({
    queryKey: coinKeys.search(query),
    queryFn: () => searchCoins(query),
    enabled: query.length >= 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
    placeholderData: [],
  });
}

// Re-export types for convenience
export type {
  CoinDetail,
  GlobalMarketData,
  TrendingCoin,
  PriceHistoryPoint,
  CoinSearchResult,
};
