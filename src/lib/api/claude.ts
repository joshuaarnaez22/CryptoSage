import { complete, completeJSON, streamComplete, SYSTEM_PROMPTS, type AIMessage } from '@/lib/ai';

// Re-export system prompts for backwards compatibility
export { SYSTEM_PROMPTS };

// Types for AI responses
export interface CoinAnalysis {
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

export interface SignalAnalysis {
  hasSignal: boolean;
  type?: 'entry' | 'exit';
  direction?: 'long' | 'short';
  confidence?: number;
  entryPrice?: number;
  targetPrice?: number;
  stopLossPrice?: number;
  riskRewardRatio?: number;
  reasoning: string;
  timeframe?: 'short-term' | 'medium-term' | 'long-term';
  expiresIn?: '24h' | '48h' | '1w';
  watchConditions?: string[];
}

export interface NewsSummary {
  marketSummary: string;
  keyDevelopments: Array<{
    headline: string;
    impact: 'bullish' | 'bearish' | 'neutral';
    coins: string[];
  }>;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  watchlist: string[];
}

// Generate coin analysis
export async function generateCoinAnalysis(coinData: {
  symbol: string;
  name: string;
  price: number;
  marketCap: number;
  rank: number;
  change24h: number;
  change7d?: number;
  volume: number;
  indicators?: {
    rsi?: number;
    macd?: number;
    ma50?: number;
    ma200?: number;
  };
  recentNews?: Array<{
    title: string;
    sentiment: string;
    timeAgo: string;
  }>;
}): Promise<CoinAnalysis> {
  const prompt = `Analyze this cryptocurrency for potential investment:

COIN: ${coinData.symbol} (${coinData.name})
CURRENT PRICE: $${coinData.price}
MARKET CAP: $${formatNumber(coinData.marketCap)} (#${coinData.rank})
24H CHANGE: ${coinData.change24h}%
${coinData.change7d ? `7D CHANGE: ${coinData.change7d}%` : ''}
VOLUME (24H): $${formatNumber(coinData.volume)}
VOLUME/MCAP RATIO: ${((coinData.volume / coinData.marketCap) * 100).toFixed(2)}%

${coinData.indicators ? `TECHNICAL INDICATORS (Daily):
- RSI (14): ${coinData.indicators.rsi ?? 'N/A'}
- MACD: ${coinData.indicators.macd ? (coinData.indicators.macd > 0 ? 'Bullish' : 'Bearish') : 'N/A'}
- Price vs 50 MA: ${coinData.indicators.ma50 ? (coinData.price > coinData.indicators.ma50 ? 'Above' : 'Below') : 'N/A'}
- Price vs 200 MA: ${coinData.indicators.ma200 ? (coinData.price > coinData.indicators.ma200 ? 'Above' : 'Below') : 'N/A'}` : ''}

${coinData.recentNews?.length ? `RECENT NEWS:
${coinData.recentNews.map(n => `- "${n.title}" (${n.sentiment}, ${n.timeAgo})`).join('\n')}` : ''}

Provide analysis in this JSON format:
{
  "summary": "2-3 sentence overview",
  "sentiment": "bullish" | "bearish" | "neutral",
  "opportunityScore": 0-100,
  "riskScore": 1-10,
  "recommendation": {
    "action": "buy" | "sell" | "hold" | "watch",
    "confidence": 0-100,
    "timeframe": "short-term" | "medium-term" | "long-term"
  },
  "entryZone": { "low": number, "high": number } | null,
  "targets": [number, number, number] | null,
  "stopLoss": number | null,
  "keyFactors": {
    "bullish": ["factor1", "factor2"],
    "bearish": ["factor1", "factor2"]
  },
  "risks": ["risk1", "risk2"],
  "reasoning": "Detailed explanation"
}`;

  const { data } = await completeJSON<CoinAnalysis>(
    [{ role: 'user', content: prompt }],
    { systemPrompt: SYSTEM_PROMPTS.analysis, maxTokens: 1000 }
  );

  return data;
}

// Generate signal analysis
export async function generateSignalAnalysis(coinData: unknown): Promise<SignalAnalysis> {
  const prompt = `Based on the following data, determine if there's a valid trading signal:

${JSON.stringify(coinData, null, 2)}

If there's a high-confidence signal (>70%), provide:
{
  "hasSignal": true,
  "type": "entry" | "exit",
  "direction": "long" | "short",
  "confidence": 0-100,
  "entryPrice": number,
  "targetPrice": number,
  "stopLossPrice": number,
  "riskRewardRatio": number,
  "reasoning": "Clear explanation",
  "timeframe": "short-term" | "medium-term" | "long-term",
  "expiresIn": "24h" | "48h" | "1w"
}

If no signal meets the threshold:
{
  "hasSignal": false,
  "reasoning": "Why no signal",
  "watchConditions": ["What would trigger a signal"]
}`;

  const { data } = await completeJSON<SignalAnalysis>(
    [{ role: 'user', content: prompt }],
    { systemPrompt: SYSTEM_PROMPTS.analysis, maxTokens: 800 }
  );

  return data;
}

// Summarize news articles
export async function summarizeNews(articles: Array<{
  title: string;
  source: string;
  summary?: string;
}>): Promise<NewsSummary> {
  const prompt = `Summarize these crypto news articles into a brief market update:

${articles.map(a => `TITLE: ${a.title}\nSOURCE: ${a.source}\n${a.summary ? `SUMMARY: ${a.summary}` : ''}`).join('\n\n')}

Provide:
{
  "marketSummary": "2-3 sentence overview of market conditions",
  "keyDevelopments": [
    { "headline": "...", "impact": "bullish|bearish|neutral", "coins": ["BTC", "ETH"] }
  ],
  "sentiment": "bullish" | "bearish" | "neutral",
  "watchlist": ["coins to watch based on news"]
}`;

  const { data } = await completeJSON<NewsSummary>(
    [{ role: 'user', content: prompt }],
    { systemPrompt: SYSTEM_PROMPTS.summarize, maxTokens: 600 }
  );

  return data;
}

// Chat with AI assistant
export async function chat(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  context?: {
    coinData?: unknown;
    recentSignals?: unknown;
  }
): Promise<string> {
  const systemPrompt = context
    ? `${SYSTEM_PROMPTS.chat}\n\nCurrent context:\n${JSON.stringify(context, null, 2)}`
    : SYSTEM_PROMPTS.chat;

  const aiMessages: AIMessage[] = messages.map(m => ({
    role: m.role,
    content: m.content,
  }));

  const response = await complete(aiMessages, { systemPrompt, maxTokens: 1000 });

  return response.content;
}

// Streaming chat for real-time responses
export async function* streamChat(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  context?: {
    coinData?: unknown;
    recentSignals?: unknown;
  }
): AsyncGenerator<string> {
  const systemPrompt = context
    ? `${SYSTEM_PROMPTS.chat}\n\nCurrent context:\n${JSON.stringify(context, null, 2)}`
    : SYSTEM_PROMPTS.chat;

  const aiMessages: AIMessage[] = messages.map(m => ({
    role: m.role,
    content: m.content,
  }));

  for await (const chunk of streamComplete(aiMessages, { systemPrompt, maxTokens: 1000 })) {
    if (!chunk.done) {
      yield chunk.content;
    }
  }
}

// Helper function to format numbers
function formatNumber(num: number): string {
  if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return num.toFixed(2);
}
