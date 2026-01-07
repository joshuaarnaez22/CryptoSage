// Technical indicator calculations for cryptocurrency analysis

export interface PriceData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicators {
  rsi: number | null;
  macd: {
    macd: number;
    signal: number;
    histogram: number;
  } | null;
  movingAverages: {
    sma20: number | null;
    sma50: number | null;
    sma100: number | null;
    sma200: number | null;
    ema12: number | null;
    ema26: number | null;
  };
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
  } | null;
  support: number | null;
  resistance: number | null;
  atr: number | null;
  trend: 'bullish' | 'bearish' | 'neutral';
  momentum: 'strong' | 'moderate' | 'weak';
}

// Simple Moving Average
export function calculateSMA(prices: number[], period: number): number | null {
  if (prices.length < period) return null;
  const slice = prices.slice(-period);
  return slice.reduce((sum, price) => sum + price, 0) / period;
}

// Exponential Moving Average
export function calculateEMA(prices: number[], period: number): number | null {
  if (prices.length < period) return null;

  const multiplier = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((sum, p) => sum + p, 0) / period;

  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema;
  }

  return ema;
}

// Relative Strength Index (RSI)
export function calculateRSI(prices: number[], period: number = 14): number | null {
  if (prices.length < period + 1) return null;

  const changes: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }

  const gains: number[] = [];
  const losses: number[] = [];

  for (const change of changes) {
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  // Calculate initial averages
  let avgGain = gains.slice(0, period).reduce((sum, g) => sum + g, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((sum, l) => sum + l, 0) / period;

  // Smoothed averages
  for (let i = period; i < gains.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
  }

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

// MACD (Moving Average Convergence Divergence)
export function calculateMACD(
  prices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): { macd: number; signal: number; histogram: number } | null {
  if (prices.length < slowPeriod + signalPeriod) return null;

  const ema12 = calculateEMA(prices, fastPeriod);
  const ema26 = calculateEMA(prices, slowPeriod);

  if (ema12 === null || ema26 === null) return null;

  const macdLine = ema12 - ema26;

  // Calculate MACD line for signal calculation
  const macdValues: number[] = [];
  for (let i = slowPeriod - 1; i < prices.length; i++) {
    const shortEma = calculateEMA(prices.slice(0, i + 1), fastPeriod);
    const longEma = calculateEMA(prices.slice(0, i + 1), slowPeriod);
    if (shortEma !== null && longEma !== null) {
      macdValues.push(shortEma - longEma);
    }
  }

  const signalLine = calculateEMA(macdValues, signalPeriod);
  if (signalLine === null) return null;

  return {
    macd: macdLine,
    signal: signalLine,
    histogram: macdLine - signalLine,
  };
}

// Bollinger Bands
export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDev: number = 2
): { upper: number; middle: number; lower: number } | null {
  if (prices.length < period) return null;

  const sma = calculateSMA(prices, period);
  if (sma === null) return null;

  const slice = prices.slice(-period);
  const squaredDiffs = slice.map((p) => Math.pow(p - sma, 2));
  const variance = squaredDiffs.reduce((sum, d) => sum + d, 0) / period;
  const standardDeviation = Math.sqrt(variance);

  return {
    upper: sma + stdDev * standardDeviation,
    middle: sma,
    lower: sma - stdDev * standardDeviation,
  };
}

// Average True Range (ATR)
export function calculateATR(data: PriceData[], period: number = 14): number | null {
  if (data.length < period + 1) return null;

  const trueRanges: number[] = [];

  for (let i = 1; i < data.length; i++) {
    const high = data[i].high;
    const low = data[i].low;
    const prevClose = data[i - 1].close;

    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low - prevClose)
    );
    trueRanges.push(tr);
  }

  // Simple ATR calculation
  return trueRanges.slice(-period).reduce((sum, tr) => sum + tr, 0) / period;
}

// Find support and resistance levels
export function findSupportResistance(
  data: PriceData[],
  lookback: number = 20
): { support: number | null; resistance: number | null } {
  if (data.length < lookback) {
    return { support: null, resistance: null };
  }

  const recentData = data.slice(-lookback);
  const lows = recentData.map((d) => d.low);
  const highs = recentData.map((d) => d.high);

  // Find local minima and maxima
  const support = Math.min(...lows);
  const resistance = Math.max(...highs);

  return { support, resistance };
}

// Determine trend based on moving averages
export function determineTrend(
  currentPrice: number,
  sma50: number | null,
  sma200: number | null
): 'bullish' | 'bearish' | 'neutral' {
  if (sma50 === null || sma200 === null) return 'neutral';

  // Golden cross / Death cross
  if (sma50 > sma200 && currentPrice > sma50) return 'bullish';
  if (sma50 < sma200 && currentPrice < sma50) return 'bearish';

  return 'neutral';
}

// Determine momentum strength
export function determineMomentum(
  rsi: number | null,
  macdHistogram: number | null
): 'strong' | 'moderate' | 'weak' {
  if (rsi === null) return 'weak';

  // Strong bullish momentum
  if (rsi > 60 && (macdHistogram === null || macdHistogram > 0)) return 'strong';
  // Strong bearish momentum
  if (rsi < 40 && (macdHistogram === null || macdHistogram < 0)) return 'strong';
  // Moderate momentum
  if ((rsi > 50 && rsi <= 60) || (rsi >= 40 && rsi < 50)) return 'moderate';

  return 'weak';
}

// Calculate all technical indicators
export function calculateAllIndicators(
  priceData: PriceData[]
): TechnicalIndicators {
  const closePrices = priceData.map((d) => d.close);
  const currentPrice = closePrices[closePrices.length - 1];

  // Moving averages
  const sma20 = calculateSMA(closePrices, 20);
  const sma50 = calculateSMA(closePrices, 50);
  const sma100 = calculateSMA(closePrices, 100);
  const sma200 = calculateSMA(closePrices, 200);
  const ema12 = calculateEMA(closePrices, 12);
  const ema26 = calculateEMA(closePrices, 26);

  // Oscillators
  const rsi = calculateRSI(closePrices);
  const macd = calculateMACD(closePrices);

  // Bands
  const bollingerBands = calculateBollingerBands(closePrices);

  // Volatility
  const atr = calculateATR(priceData);

  // Support/Resistance
  const { support, resistance } = findSupportResistance(priceData);

  // Trend and momentum
  const trend = determineTrend(currentPrice, sma50, sma200);
  const momentum = determineMomentum(rsi, macd?.histogram ?? null);

  return {
    rsi,
    macd,
    movingAverages: {
      sma20,
      sma50,
      sma100,
      sma200,
      ema12,
      ema26,
    },
    bollingerBands,
    support,
    resistance,
    atr,
    trend,
    momentum,
  };
}

// Generate indicator summary for AI analysis
export function generateIndicatorSummary(indicators: TechnicalIndicators): string {
  const parts: string[] = [];

  // RSI
  if (indicators.rsi !== null) {
    let rsiStatus = 'neutral';
    if (indicators.rsi > 70) rsiStatus = 'overbought';
    else if (indicators.rsi < 30) rsiStatus = 'oversold';
    parts.push(`RSI(14): ${indicators.rsi.toFixed(1)} (${rsiStatus})`);
  }

  // MACD
  if (indicators.macd) {
    const macdStatus = indicators.macd.histogram > 0 ? 'bullish' : 'bearish';
    parts.push(`MACD: ${macdStatus} (histogram: ${indicators.macd.histogram.toFixed(4)})`);
  }

  // Moving Averages
  const { sma50, sma200 } = indicators.movingAverages;
  if (sma50 && sma200) {
    const maStatus = sma50 > sma200 ? 'Golden Cross' : 'Death Cross';
    parts.push(`MA: ${maStatus}`);
  }

  // Bollinger Bands
  if (indicators.bollingerBands) {
    parts.push(
      `BB: Upper ${indicators.bollingerBands.upper.toFixed(2)}, ` +
        `Lower ${indicators.bollingerBands.lower.toFixed(2)}`
    );
  }

  // Support/Resistance
  if (indicators.support && indicators.resistance) {
    parts.push(
      `Support: $${indicators.support.toFixed(2)}, ` +
        `Resistance: $${indicators.resistance.toFixed(2)}`
    );
  }

  // Overall
  parts.push(`Trend: ${indicators.trend}, Momentum: ${indicators.momentum}`);

  return parts.join('\n');
}
