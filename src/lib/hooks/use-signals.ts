'use client';

import { useQuery } from '@tanstack/react-query';
import type { Signal } from '@/types';

// Query keys
export const signalKeys = {
  all: ['signals'] as const,
  lists: () => [...signalKeys.all, 'list'] as const,
  list: (filters: { coinId?: string; type?: string }) =>
    [...signalKeys.lists(), filters] as const,
  coin: (coinId: string) => [...signalKeys.all, 'coin', coinId] as const,
};

// Types
interface SignalsResponse {
  signals: Signal[];
  total: number;
}

// Fetch signals with filters
async function fetchSignals(options?: {
  coinId?: string;
  type?: 'entry' | 'exit' | 'hold';
  status?: 'active' | 'expired';
  limit?: number;
}): Promise<SignalsResponse> {
  const params = new URLSearchParams();

  if (options?.coinId) params.set('coin', options.coinId);
  if (options?.type) params.set('type', options.type);
  if (options?.status) params.set('status', options.status);
  if (options?.limit) params.set('limit', options.limit.toString());

  const response = await fetch(`/api/signals?${params}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch signals');
  }

  return response.json();
}

// Fetch signals for a specific coin
async function fetchCoinSignals(coinId: string): Promise<SignalsResponse> {
  const response = await fetch(`/api/signals/${coinId}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch coin signals');
  }

  return response.json();
}

// Hook to get all signals with filters
export function useSignals(options?: {
  coinId?: string;
  type?: 'entry' | 'exit' | 'hold';
  status?: 'active' | 'expired';
  limit?: number;
}) {
  return useQuery({
    queryKey: signalKeys.list({
      coinId: options?.coinId,
      type: options?.type,
    }),
    queryFn: () => fetchSignals(options),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook for signals of a specific coin
export function useCoinSignals(coinId: string) {
  return useQuery({
    queryKey: signalKeys.coin(coinId),
    queryFn: () => fetchCoinSignals(coinId),
    enabled: !!coinId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook to get entry signals only
export function useEntrySignals(limit = 10) {
  return useQuery({
    queryKey: signalKeys.list({ type: 'entry' }),
    queryFn: () => fetchSignals({ type: 'entry', status: 'active', limit }),
    staleTime: 5 * 60 * 1000,
  });
}

// Hook to get active signals count
export function useActiveSignalsCount() {
  return useQuery({
    queryKey: [...signalKeys.all, 'count'],
    queryFn: async () => {
      const { total } = await fetchSignals({ status: 'active' });
      return total;
    },
    staleTime: 5 * 60 * 1000,
  });
}
