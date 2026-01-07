import { completeJSON, SYSTEM_PROMPTS } from '@/lib/ai';
import { getFromCache, setInCache } from '@/lib/redis';
import {
  calculateAllIndicators,
  generateIndicatorSummary,
  type PriceData,
  type TechnicalIndicators,
} from './indicators';
import type { Signal } from '@/types';

// Environment flag to use mock data (useful for development/testing)
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

// Cache TTLs
const CACHE_TTL = {
  signal: 3600, // 1 hour
  analysis: 1800, // 30 minutes
};

// Signal generation input
interface SignalInput {
  coinId: string;
  symbol: string;
  name: string;
  currentPrice: number;
  priceHistory: PriceData[];
  marketCap?: number;
  volume24h?: number;
  priceChange24h?: number;
  priceChange7d?: number;
  recentNews?: Array<{
    title: string;
    sentiment: string;
  }>;
}

// AI Signal Response
interface AISignalResponse {
  hasSignal: boolean;
  type?: 'entry' | 'exit' | 'hold';
  direction?: 'long' | 'short';
  confidence: number;
  entryPrice?: number;
  targetPrice?: number;
  stopLossPrice?: number;
  riskRewardRatio?: number;
  reasoning: string;
  timeframe?: 'short-term' | 'medium-term' | 'long-term';
  expiresIn?: '24h' | '48h' | '1w';
  keyFactors: {
    bullish: string[];
    bearish: string[];
  };
}

// Generate trading signal using AI
export async function generateSignal(input: SignalInput): Promise<Signal | null> {
  const cacheKey = `signal:${input.coinId}:${Date.now().toString().slice(0, -6)}`;

  // Check cache first
  const cached = await getFromCache<Signal>(cacheKey);
  if (cached) {
    return cached;
  }

  // Calculate technical indicators
  const indicators = calculateAllIndicators(input.priceHistory);
  const indicatorSummary = generateIndicatorSummary(indicators);

  // Build prompt for AI
  const prompt = `Analyze this cryptocurrency and determine if there's a valid trading signal.

COIN: ${input.symbol} (${input.name})
CURRENT PRICE: $${input.currentPrice.toFixed(input.currentPrice < 1 ? 6 : 2)}
${input.marketCap ? `MARKET CAP: $${formatNumber(input.marketCap)}` : ''}
${input.volume24h ? `24H VOLUME: $${formatNumber(input.volume24h)}` : ''}
${input.priceChange24h !== undefined ? `24H CHANGE: ${input.priceChange24h.toFixed(2)}%` : ''}
${input.priceChange7d !== undefined ? `7D CHANGE: ${input.priceChange7d.toFixed(2)}%` : ''}

TECHNICAL INDICATORS:
${indicatorSummary}

${
  input.recentNews?.length
    ? `RECENT NEWS:\n${input.recentNews.map((n) => `- ${n.title} (${n.sentiment})`).join('\n')}`
    : ''
}

Based on this data, provide a trading signal analysis. Only generate a signal if confidence is above 65%.

Respond with JSON:
{
  "hasSignal": boolean,
  "type": "entry" | "exit" | "hold",
  "direction": "long" | "short" | null,
  "confidence": 0-100,
  "entryPrice": number | null,
  "targetPrice": number | null,
  "stopLossPrice": number | null,
  "riskRewardRatio": number | null,
  "reasoning": "Clear explanation of the signal",
  "timeframe": "short-term" | "medium-term" | "long-term",
  "expiresIn": "24h" | "48h" | "1w",
  "keyFactors": {
    "bullish": ["factor1", "factor2"],
    "bearish": ["factor1", "factor2"]
  }
}`;

  try {
    const { data: aiResponse } = await completeJSON<AISignalResponse>(
      [{ role: 'user', content: prompt }],
      { systemPrompt: SYSTEM_PROMPTS.analysis, maxTokens: 800 }
    );

    // Don't create signal if confidence is too low or no signal
    if (!aiResponse.hasSignal || aiResponse.confidence < 65) {
      return null;
    }

    // Create signal object
    const signal: Signal = {
      id: `${input.coinId}-${Date.now()}`,
      coinId: input.coinId,
      symbol: input.symbol,
      name: input.name,
      currentPrice: input.currentPrice,
      type: aiResponse.type || 'hold',
      direction: aiResponse.direction || null,
      confidence: aiResponse.confidence,
      entryPrice: aiResponse.entryPrice || null,
      targetPrice: aiResponse.targetPrice || null,
      stopLossPrice: aiResponse.stopLossPrice || null,
      reasoning: aiResponse.reasoning,
      timeframe: aiResponse.timeframe || 'short-term',
      status: 'active',
      createdAt: new Date().toISOString(),
      expiresAt: calculateExpiry(aiResponse.expiresIn),
    };

    // Cache the signal
    await setInCache(cacheKey, signal, CACHE_TTL.signal);

    return signal;
  } catch (error) {
    console.error('Signal generation error:', error);
    return null;
  }
}

// Generate signals for multiple coins
export async function generateBatchSignals(
  inputs: SignalInput[]
): Promise<Signal[]> {
  const signals: Signal[] = [];

  // Process in batches to avoid rate limits
  const batchSize = 3;
  for (let i = 0; i < inputs.length; i += batchSize) {
    const batch = inputs.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map(generateSignal));

    for (const signal of batchResults) {
      if (signal) {
        signals.push(signal);
      }
    }

    // Add delay between batches
    if (i + batchSize < inputs.length) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  return signals;
}

// Quick signal check based on indicators only (no AI)
export function quickSignalCheck(
  indicators: TechnicalIndicators,
  currentPrice: number
): {
  signal: 'buy' | 'sell' | 'hold';
  strength: 'strong' | 'moderate' | 'weak';
  reasons: string[];
} {
  const reasons: string[] = [];
  let bullishScore = 0;
  let bearishScore = 0;

  // RSI signals
  if (indicators.rsi !== null) {
    if (indicators.rsi < 30) {
      bullishScore += 2;
      reasons.push('RSI oversold (<30)');
    } else if (indicators.rsi > 70) {
      bearishScore += 2;
      reasons.push('RSI overbought (>70)');
    } else if (indicators.rsi < 45) {
      bullishScore += 1;
      reasons.push('RSI showing recovery potential');
    } else if (indicators.rsi > 55) {
      bearishScore += 1;
      reasons.push('RSI showing weakness');
    }
  }

  // MACD signals
  if (indicators.macd) {
    if (indicators.macd.histogram > 0 && indicators.macd.macd > indicators.macd.signal) {
      bullishScore += 2;
      reasons.push('MACD bullish crossover');
    } else if (indicators.macd.histogram < 0 && indicators.macd.macd < indicators.macd.signal) {
      bearishScore += 2;
      reasons.push('MACD bearish crossover');
    }
  }

  // Moving average signals
  const { sma50, sma200, sma20 } = indicators.movingAverages;
  if (sma50 && sma200) {
    if (sma50 > sma200) {
      bullishScore += 1;
      reasons.push('Golden cross (50MA > 200MA)');
    } else {
      bearishScore += 1;
      reasons.push('Death cross (50MA < 200MA)');
    }
  }

  if (sma20 && currentPrice > sma20) {
    bullishScore += 1;
    reasons.push('Price above 20 SMA');
  } else if (sma20 && currentPrice < sma20) {
    bearishScore += 1;
    reasons.push('Price below 20 SMA');
  }

  // Bollinger Band signals
  if (indicators.bollingerBands) {
    if (currentPrice <= indicators.bollingerBands.lower) {
      bullishScore += 2;
      reasons.push('Price at lower Bollinger Band');
    } else if (currentPrice >= indicators.bollingerBands.upper) {
      bearishScore += 2;
      reasons.push('Price at upper Bollinger Band');
    }
  }

  // Support/Resistance signals
  if (indicators.support && indicators.resistance) {
    const range = indicators.resistance - indicators.support;
    const position = (currentPrice - indicators.support) / range;

    if (position < 0.2) {
      bullishScore += 1;
      reasons.push('Price near support level');
    } else if (position > 0.8) {
      bearishScore += 1;
      reasons.push('Price near resistance level');
    }
  }

  // Determine signal
  const totalScore = bullishScore - bearishScore;
  let signal: 'buy' | 'sell' | 'hold';
  let strength: 'strong' | 'moderate' | 'weak';

  if (totalScore >= 4) {
    signal = 'buy';
    strength = 'strong';
  } else if (totalScore >= 2) {
    signal = 'buy';
    strength = 'moderate';
  } else if (totalScore <= -4) {
    signal = 'sell';
    strength = 'strong';
  } else if (totalScore <= -2) {
    signal = 'sell';
    strength = 'moderate';
  } else {
    signal = 'hold';
    strength = 'weak';
  }

  return { signal, strength, reasons };
}

// Get mock signals for development
export function getMockSignals(): Signal[] {
  const now = new Date();

  return [
    {
      id: 'sig-1',
      coinId: 'bitcoin',
      symbol: 'BTC',
      name: 'Bitcoin',
      currentPrice: 67234,
      type: 'entry',
      direction: 'long',
      confidence: 85,
      entryPrice: 67000,
      targetPrice: 72000,
      stopLossPrice: 64000,
      reasoning:
        'Strong bullish momentum with RSI recovering from oversold levels. MACD showing bullish crossover. Price holding above key support at $65,000.',
      timeframe: 'medium-term',
      status: 'active',
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
      expiresAt: new Date(now.getTime() + 46 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'sig-2',
      coinId: 'ethereum',
      symbol: 'ETH',
      name: 'Ethereum',
      currentPrice: 3456,
      type: 'hold',
      direction: null,
      confidence: 72,
      entryPrice: null,
      targetPrice: null,
      stopLossPrice: null,
      reasoning:
        'Consolidating in a range. Wait for breakout confirmation above $3,600 or breakdown below $3,200 before taking new positions.',
      timeframe: 'short-term',
      status: 'active',
      createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
      expiresAt: new Date(now.getTime() + 20 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'sig-3',
      coinId: 'solana',
      symbol: 'SOL',
      name: 'Solana',
      currentPrice: 142.5,
      type: 'exit',
      direction: 'long',
      confidence: 78,
      entryPrice: null,
      targetPrice: null,
      stopLossPrice: null,
      reasoning:
        'Taking profits recommended. RSI in overbought territory and price approaching major resistance at $150. Network congestion concerns may lead to short-term pullback.',
      timeframe: 'short-term',
      status: 'active',
      createdAt: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(),
      expiresAt: new Date(now.getTime() + 18 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'sig-4',
      coinId: 'ripple',
      symbol: 'XRP',
      name: 'XRP',
      currentPrice: 0.62,
      type: 'entry',
      direction: 'long',
      confidence: 68,
      entryPrice: 0.62,
      targetPrice: 0.75,
      stopLossPrice: 0.55,
      reasoning:
        'Regulatory clarity improving sentiment. Technical setup showing higher lows. Volume increasing on up days.',
      timeframe: 'medium-term',
      status: 'active',
      createdAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
      expiresAt: new Date(now.getTime() + 40 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'sig-5',
      coinId: 'cardano',
      symbol: 'ADA',
      name: 'Cardano',
      currentPrice: 0.45,
      type: 'hold',
      direction: null,
      confidence: 65,
      entryPrice: null,
      targetPrice: null,
      stopLossPrice: null,
      reasoning:
        'Neutral stance. Waiting for clear direction. Development activity remains strong but price action lacks momentum.',
      timeframe: 'short-term',
      status: 'active',
      createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
      expiresAt: new Date(now.getTime() + 12 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

// Get signals with optional filters - generates real signals using AI
export async function getSignals(options?: {
  coinId?: string;
  type?: 'entry' | 'exit' | 'hold';
  status?: 'active' | 'expired';
  limit?: number;
}): Promise<Signal[]> {
  const { coinId, type, status = 'active', limit = 20 } = options || {};

  // Use mock data if enabled via environment variable
  if (USE_MOCK_DATA) {
    let signals = getMockSignals();

    if (coinId) {
      signals = signals.filter((s) => s.coinId === coinId);
    }
    if (type) {
      signals = signals.filter((s) => s.type === type);
    }
    if (status === 'active') {
      const now = new Date();
      signals = signals.filter(
        (s) => s.status === 'active' && (!s.expiresAt || new Date(s.expiresAt) > now)
      );
    }
    signals.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return signals.slice(0, limit);
  }

  // Cache key for generated signals
  const cacheKey = `signals:list:${coinId || 'top'}:${Date.now().toString().slice(0, -6)}`;

  // Check cache first
  const cached = await getFromCache<Signal[]>(cacheKey);
  if (cached) {
    let signals = cached;

    // Apply filters
    if (coinId) {
      signals = signals.filter((s) => s.coinId === coinId);
    }
    if (type) {
      signals = signals.filter((s) => s.type === type);
    }
    if (status === 'active') {
      const now = new Date();
      signals = signals.filter(
        (s) => s.status === 'active' && (!s.expiresAt || new Date(s.expiresAt) > now)
      );
    }

    return signals.slice(0, limit);
  }

  // Import coingecko functions dynamically to avoid circular deps
  const { getCoins, getPriceHistory } = await import('@/lib/api/coingecko');

  // Determine which coins to analyze
  let coinsToAnalyze: string[];
  if (coinId) {
    coinsToAnalyze = [coinId];
  } else {
    // Get top coins by market cap
    const topCoins = await getCoins(1, 10);
    coinsToAnalyze = topCoins.map((c) => c.id);
  }

  const signals: Signal[] = [];

  // Generate signals for each coin
  for (const id of coinsToAnalyze.slice(0, 5)) {
    try {
      // Get coin data
      const coins = await getCoins(1, 100);
      const coin = coins.find((c) => c.id === id);
      if (!coin) continue;

      // Get price history for indicators
      const priceHistory = await getPriceHistory(id, 30);

      // Convert price history to PriceData format
      const priceData: PriceData[] = priceHistory.map((p, i, arr) => {
        const prevPrice = i > 0 ? arr[i - 1].price : p.price;
        const variance = Math.abs(p.price - prevPrice) * 0.5;
        return {
          timestamp: p.timestamp,
          open: prevPrice,
          high: Math.max(p.price, prevPrice) + variance * 0.3,
          low: Math.min(p.price, prevPrice) - variance * 0.3,
          close: p.price,
          volume: coin.totalVolume / 30, // Approximate daily volume
        };
      });

      if (priceData.length < 30) continue;

      // Generate signal using AI
      const signal = await generateSignal({
        coinId: id,
        symbol: coin.symbol,
        name: coin.name,
        currentPrice: coin.currentPrice,
        priceHistory: priceData,
        marketCap: coin.marketCap,
        volume24h: coin.totalVolume,
        priceChange24h: coin.priceChangePercentage24h,
      });

      if (signal) {
        signals.push(signal);
      }
    } catch (error) {
      console.error(`Error generating signal for ${id}:`, error);
    }
  }

  // Cache the results
  if (signals.length > 0) {
    await setInCache(cacheKey, signals, CACHE_TTL.signal);
  }

  // Apply filters
  let filteredSignals = signals;
  if (type) {
    filteredSignals = filteredSignals.filter((s) => s.type === type);
  }
  if (status === 'active') {
    const now = new Date();
    filteredSignals = filteredSignals.filter(
      (s) => s.status === 'active' && (!s.expiresAt || new Date(s.expiresAt) > now)
    );
  }

  // Sort by confidence (highest first)
  filteredSignals.sort((a, b) => (b.confidence || 0) - (a.confidence || 0));

  return filteredSignals.slice(0, limit);
}

// Helper functions
function formatNumber(num: number): string {
  if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return num.toFixed(2);
}

function calculateExpiry(expiresIn?: '24h' | '48h' | '1w'): string {
  const now = new Date();
  switch (expiresIn) {
    case '24h':
      return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    case '48h':
      return new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString();
    case '1w':
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    default:
      return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
  }
}
