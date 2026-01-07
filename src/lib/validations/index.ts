import { z } from 'zod';

// Alert form validation
export const createAlertSchema = z.object({
  coinId: z.string().min(1, 'Please select a coin'),
  type: z.enum(['price', 'signal', 'news', 'portfolio']),
  priceAbove: z.number().positive().optional(),
  priceBelow: z.number().positive().optional(),
  channels: z.array(z.enum(['in_app', 'email', 'push', 'webhook'])).min(1, 'Select at least one channel'),
});

export type CreateAlertInput = z.infer<typeof createAlertSchema>;

// Portfolio transaction validation
export const addTransactionSchema = z.object({
  coinId: z.string().min(1, 'Please select a coin'),
  type: z.enum(['buy', 'sell', 'transfer']),
  quantity: z.number().positive('Quantity must be positive'),
  pricePerUnit: z.number().positive('Price must be positive'),
  fee: z.number().min(0).default(0),
  notes: z.string().max(500).optional(),
  transactionDate: z.date().default(() => new Date()),
});

export type AddTransactionInput = z.infer<typeof addTransactionSchema>;

// Watchlist item validation
export const addToWatchlistSchema = z.object({
  coinId: z.string().min(1, 'Please select a coin'),
  alertsEnabled: z.boolean().default(true),
  priceAlertAbove: z.number().positive().optional(),
  priceAlertBelow: z.number().positive().optional(),
  notes: z.string().max(500).optional(),
});

export type AddToWatchlistInput = z.infer<typeof addToWatchlistSchema>;

// User preferences validation
export const userPreferencesSchema = z.object({
  currency: z.enum(['usd', 'eur', 'gbp', 'btc', 'eth']).default('usd'),
  theme: z.enum(['light', 'dark', 'system']).default('system'),
  emailNotifications: z.boolean().default(true),
  pushNotifications: z.boolean().default(false),
  defaultTimeframe: z.enum(['1h', '4h', '1d', '1w']).default('1d'),
});

export type UserPreferencesInput = z.infer<typeof userPreferencesSchema>;

// Search/filter validation
export const coinSearchSchema = z.object({
  query: z.string().max(100).optional(),
  sortBy: z.enum(['market_cap', 'price', 'volume', 'change_24h', 'name']).default('market_cap'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.number().int().positive().default(1),
  perPage: z.number().int().min(10).max(100).default(20),
});

export type CoinSearchInput = z.infer<typeof coinSearchSchema>;
