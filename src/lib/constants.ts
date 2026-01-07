// Application constants

export const APP_NAME = 'CryptoSage';
export const APP_DESCRIPTION = 'AI-Powered Crypto Intelligence Platform';

// API Rate Limits
export const COINGECKO_RATE_LIMIT = 30; // calls per minute (free tier)

// Cache TTLs (in seconds)
export const CACHE_TTL = {
  COIN_LIST: 300, // 5 minutes
  COIN_DETAILS: 60, // 1 minute
  NEWS: 1800, // 30 minutes
  SIGNALS: 900, // 15 minutes
  GLOBAL_DATA: 300, // 5 minutes
} as const;

// Signal Configuration
export const SIGNAL_CONFIDENCE_THRESHOLD = 70;
export const SIGNAL_EXPIRY_HOURS = {
  'short-term': 24,
  'medium-term': 72,
  'long-term': 168,
} as const;

// Technical Analysis
export const RSI_OVERSOLD = 30;
export const RSI_OVERBOUGHT = 70;

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
