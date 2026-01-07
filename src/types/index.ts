// Core type definitions for CryptoSage

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  currentPrice: number;
  marketCap: number;
  marketCapRank: number;
  totalVolume: number;
  priceChange24h: number;
  priceChangePercentage24h: number;
  circulatingSupply: number;
  totalSupply: number | null;
  ath: number;
  athDate: string;
  atl: number;
  atlDate: string;
  lastUpdated: string;
}

export interface Signal {
  id: string;
  coinId: string;
  symbol: string;
  name: string;
  currentPrice: number;
  type: 'entry' | 'exit' | 'hold';
  direction: 'long' | 'short' | null;
  confidence: number;
  entryPrice: number | null;
  targetPrice: number | null;
  stopLossPrice: number | null;
  reasoning: string;
  timeframe: 'short-term' | 'medium-term' | 'long-term';
  status: 'active' | 'hit_target' | 'hit_stop' | 'expired' | 'invalidated';
  createdAt: string;
  expiresAt: string | null;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string | null;
  aiSummary: string | null;
  url: string;
  source: string;
  imageUrl: string | null;
  publishedAt: string;
  sentimentScore: number | null;
  sentimentLabel: 'positive' | 'negative' | 'neutral' | null;
  importanceScore: number | null;
  relatedCoins: string[];
}

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  holdings: PortfolioHolding[];
  totalValue: number;
  totalPnl: number;
  totalPnlPercentage: number;
}

export interface PortfolioHolding {
  id: string;
  coinId: string;
  quantity: number;
  averageBuyPrice: number;
  currentValue: number;
  pnl: number;
  pnlPercentage: number;
}

export interface Alert {
  id: string;
  userId: string;
  type: 'price' | 'signal' | 'news' | 'portfolio';
  coinId: string | null;
  condition: Record<string, unknown>;
  status: 'active' | 'triggered' | 'disabled';
  channels: ('in_app' | 'email' | 'push' | 'webhook')[];
  createdAt: string;
  triggeredAt: string | null;
}

export interface TechnicalIndicators {
  rsi: number | null;
  macd: number | null;
  macdSignal: number | null;
  macdHistogram: number | null;
  ma20: number | null;
  ma50: number | null;
  ma100: number | null;
  ma200: number | null;
  bollingerUpper: number | null;
  bollingerMiddle: number | null;
  bollingerLower: number | null;
  supportLevel: number | null;
  resistanceLevel: number | null;
}

export interface AIAnalysis {
  summary: string;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  opportunityScore: number;
  riskScore: number;
  recommendation: {
    action: 'buy' | 'sell' | 'hold' | 'watch';
    confidence: number;
    timeframe: 'short-term' | 'medium-term' | 'long-term';
  };
  entryZone: { low: number; high: number } | null;
  targets: number[] | null;
  stopLoss: number | null;
  keyFactors: {
    bullish: string[];
    bearish: string[];
  };
  risks: string[];
  reasoning: string;
}
