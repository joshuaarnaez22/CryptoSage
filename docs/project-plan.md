# CryptoSage

> AI-Powered Crypto Intelligence Platform

An intelligent web application that aggregates cryptocurrency news, analyzes market conditions, and provides actionable insights on optimal entry and exit points for various coins.

---

## Table of Contents

- [Overview](#overview)
- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Database Schema](#database-schema)
- [External APIs](#external-apis)
- [AI Integration](#ai-integration)
- [Project Structure](#project-structure)
- [Development Phases](#development-phases)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Legal Considerations](#legal-considerations)
- [Future Enhancements](#future-enhancements)

---

## Overview

**CryptoSage** is a Next.js-based web application designed to help cryptocurrency investors make informed decisions by combining real-time market data, news aggregation, sentiment analysis, and AI-powered insights.

### Value Proposition

- **Stay Informed**: Aggregated news from multiple crypto sources with AI-generated summaries
- **Discover Opportunities**: AI identifies potential investment opportunities based on technical and sentiment analysis
- **Time Your Trades**: Get intelligent entry/exit signals with clear reasoning
- **Reduce Noise**: Cut through the chaos of crypto markets with data-driven insights

---

## Core Features

### 1. Dashboard

- Market overview with top gainers/losers
- Fear & Greed Index display
- Portfolio summary (if connected)
- Personalized watchlist
- Latest high-priority signals

### 2. News Aggregation Module

- Real-time news feed from multiple sources
- AI-powered sentiment analysis per article
- Categorization by coin/token
- Market-moving news alerts
- Search and filter capabilities
- AI-generated daily/weekly summaries

### 3. Coin Discovery & Analysis

- Comprehensive coin listings with key metrics
- Individual coin pages with:
  - Price charts (multiple timeframes)
  - Technical indicators visualization
  - AI-generated analysis
  - Related news feed
  - Social sentiment metrics
- Trending coins detection
- Volume spike alerts
- "Opportunity Score" (1-100) for each coin

### 4. Entry/Exit Signal Engine

- Technical analysis integration:
  - RSI (Relative Strength Index)
  - MACD (Moving Average Convergence Divergence)
  - Moving Averages (20, 50, 100, 200)
  - Bollinger Bands
  - Support/Resistance levels
- AI-powered signal generation
- Natural language explanations
- Confidence scores
- Suggested entry price, target, and stop-loss
- Historical signal performance tracking

### 5. Alert System

- Custom price alerts
- Signal notifications
- News alerts for watchlist coins
- Delivery channels:
  - In-app notifications
  - Email
  - Push notifications (PWA)
  - Webhook (for advanced users)

### 6. Portfolio Tracker

- Manual portfolio entry
- Wallet connection (read-only)
- P&L tracking
- AI-generated portfolio insights
- Rebalancing suggestions
- Performance analytics

### 7. AI Chat Assistant

- Conversational interface for queries
- Ask about specific coins
- Get explanations of signals
- Market Q&A

---

## Tech Stack

| Category | Technology | Purpose |
|----------|------------|---------|
| **Framework** | Next.js 16 (App Router) | Full-stack React framework |
| **Language** | TypeScript | Type safety |
| **Styling** | TailwindCSS | Utility-first CSS |
| **UI Components** | shadcn/ui | Accessible, customizable components |
| **Charts** | TradingView Lightweight Charts / Recharts | Price and data visualization |
| **Database** | PostgreSQL (Neon) | Primary data store |
| **Caching** | Upstash Redis | API response caching, rate limiting |
| **Data Fetching** | TanStack Query | Client-side caching, data synchronization |
| **Vector DB** | pgvector (Neon) | Semantic search for news |
| **Authentication** | Clerk | User authentication |
| **AI** | Claude API (Anthropic) | Analysis, signals, chat |
| **Background Jobs** | Trigger.dev / Vercel Cron | Scheduled data fetching |
| **Hosting** | Vercel | Deployment and serverless functions |
| **Analytics** | PostHog / Vercel Analytics | Usage tracking |
| **Error Tracking** | Sentry | Error monitoring |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                   Next.js Frontend                        │  │
│  │  - React Server Components                                │  │
│  │  - Client Components for interactivity                    │  │
│  │  - Real-time updates (WebSocket/SSE)                      │  │
│  │  - PWA support for push notifications                     │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                          API LAYER                              │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                 Next.js API Routes                        │  │
│  │                                                           │  │
│  │  /api/auth/*        - Authentication endpoints            │  │
│  │  /api/coins         - Coin data and listings              │  │
│  │  /api/coins/[id]    - Individual coin details             │  │
│  │  /api/news          - News feed                           │  │
│  │  /api/signals       - Trading signals                     │  │
│  │  /api/portfolio     - Portfolio management                │  │
│  │  /api/alerts        - Alert management                    │  │
│  │  /api/chat          - AI chat endpoint                    │  │
│  │  /api/watchlist     - Watchlist CRUD                      │  │
│  │  /api/webhooks/*    - External service webhooks           │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                       SERVICE LAYER                             │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐   │
│  │  Data Service   │ │   AI Service    │ │  User Service   │   │
│  │                 │ │                 │ │                 │   │
│  │ - Fetch prices  │ │ - Analyze coins │ │ - Auth/Profile  │   │
│  │ - Fetch news    │ │ - Gen signals   │ │ - Preferences   │   │
│  │ - Calc techs    │ │ - Summarize     │ │ - Watchlists    │   │
│  │ - Aggregate     │ │ - Chat          │ │ - Alerts        │   │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘   │
│                                                                 │
│  ┌─────────────────┐ ┌─────────────────┐                       │
│  │  Signal Service │ │  Alert Service  │                       │
│  │                 │ │                 │                       │
│  │ - Generate      │ │ - Check triggers│                       │
│  │ - Validate      │ │ - Send notifs   │                       │
│  │ - Track perf    │ │ - Queue emails  │                       │
│  └─────────────────┘ └─────────────────┘                       │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                               │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐   │
│  │   PostgreSQL    │ │     Redis       │ │   Vector DB     │   │
│  │     (Neon)      │ │   (Upstash)     │ │   (pgvector)    │   │
│  │                 │ │                 │ │                 │   │
│  │ - Users         │ │ - API cache     │ │ - News embeddings│  │
│  │ - Portfolios    │ │ - Rate limits   │ │ - Semantic search│  │
│  │ - Signals       │ │ - Sessions      │ │                 │   │
│  │ - News cache    │ │ - Real-time     │ │                 │   │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     EXTERNAL SERVICES                           │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │  CoinGecko   │ │  Claude API  │ │   Resend     │            │
│  │ Prices/News  │ │  AI Analysis │ │   Emails     │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
└─────────────────────────────────────────────────────────────────┘
```

### Background Jobs Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     SCHEDULED JOBS                              │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Every 1 minute:   Fetch top 20 coin prices             │   │
│  │  Every 5 minutes:  Fetch top 100 coin prices            │   │
│  │  Every 15 minutes: Run signal analysis on active coins  │   │
│  │  Every 30 minutes: Fetch and process news               │   │
│  │  Every 1 hour:     Update technical indicators          │   │
│  │  Every 6 hours:    Full coin list sync                  │   │
│  │  Every 24 hours:   Cleanup old data, generate reports   │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

```sql
-- =============================================
-- USERS & AUTHENTICATION
-- =============================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    email_verified TIMESTAMP WITH TIME ZONE,
    preferences JSONB DEFAULT '{}'::jsonb
);

CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    provider VARCHAR(50) NOT NULL,
    provider_account_id VARCHAR(255) NOT NULL,
    refresh_token TEXT,
    access_token TEXT,
    expires_at BIGINT,
    token_type VARCHAR(50),
    scope TEXT,
    id_token TEXT,
    UNIQUE(provider, provider_account_id)
);

CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_token VARCHAR(255) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    expires TIMESTAMP WITH TIME ZONE NOT NULL
);

-- =============================================
-- COINS & MARKET DATA
-- =============================================

CREATE TABLE coins (
    id VARCHAR(100) PRIMARY KEY, -- coingecko id
    symbol VARCHAR(20) NOT NULL,
    name VARCHAR(255) NOT NULL,
    image_url TEXT,
    current_price DECIMAL(20, 8),
    market_cap BIGINT,
    market_cap_rank INTEGER,
    total_volume BIGINT,
    price_change_24h DECIMAL(20, 8),
    price_change_percentage_24h DECIMAL(10, 4),
    circulating_supply DECIMAL(30, 8),
    total_supply DECIMAL(30, 8),
    ath DECIMAL(20, 8),
    ath_date TIMESTAMP WITH TIME ZONE,
    atl DECIMAL(20, 8),
    atl_date TIMESTAMP WITH TIME ZONE,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- AI Analysis fields
    ai_analysis TEXT,
    ai_analysis_updated_at TIMESTAMP WITH TIME ZONE,
    opportunity_score INTEGER CHECK (opportunity_score >= 0 AND opportunity_score <= 100),
    risk_score INTEGER CHECK (risk_score >= 1 AND risk_score <= 10),
    sentiment VARCHAR(20) CHECK (sentiment IN ('bullish', 'bearish', 'neutral'))
);

CREATE TABLE coin_price_history (
    id BIGSERIAL PRIMARY KEY,
    coin_id VARCHAR(100) REFERENCES coins(id) ON DELETE CASCADE,
    price DECIMAL(20, 8) NOT NULL,
    volume BIGINT,
    market_cap BIGINT,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    UNIQUE(coin_id, timestamp)
);

CREATE TABLE technical_indicators (
    id BIGSERIAL PRIMARY KEY,
    coin_id VARCHAR(100) REFERENCES coins(id) ON DELETE CASCADE,
    timeframe VARCHAR(10) NOT NULL, -- '1h', '4h', '1d', '1w'
    rsi DECIMAL(10, 4),
    macd DECIMAL(20, 8),
    macd_signal DECIMAL(20, 8),
    macd_histogram DECIMAL(20, 8),
    ma_20 DECIMAL(20, 8),
    ma_50 DECIMAL(20, 8),
    ma_100 DECIMAL(20, 8),
    ma_200 DECIMAL(20, 8),
    ema_12 DECIMAL(20, 8),
    ema_26 DECIMAL(20, 8),
    bollinger_upper DECIMAL(20, 8),
    bollinger_middle DECIMAL(20, 8),
    bollinger_lower DECIMAL(20, 8),
    support_level DECIMAL(20, 8),
    resistance_level DECIMAL(20, 8),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(coin_id, timeframe)
);

-- =============================================
-- NEWS & SENTIMENT
-- =============================================

CREATE TABLE news_articles (
    id BIGSERIAL PRIMARY KEY,
    external_id VARCHAR(255) UNIQUE,
    title TEXT NOT NULL,
    summary TEXT,
    ai_summary TEXT,
    content TEXT,
    url TEXT NOT NULL,
    source VARCHAR(100),
    source_domain VARCHAR(255),
    image_url TEXT,
    published_at TIMESTAMP WITH TIME ZONE,
    fetched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    sentiment_score DECIMAL(5, 4), -- -1 to 1
    sentiment_label VARCHAR(20), -- 'positive', 'negative', 'neutral'
    importance_score INTEGER CHECK (importance_score >= 1 AND importance_score <= 10),
    related_coins TEXT[], -- array of coin ids
    categories TEXT[],
    embedding vector(1536) -- for semantic search
);

CREATE INDEX idx_news_published_at ON news_articles(published_at DESC);
CREATE INDEX idx_news_related_coins ON news_articles USING GIN(related_coins);
CREATE INDEX idx_news_embedding ON news_articles USING ivfflat (embedding vector_cosine_ops);

-- =============================================
-- SIGNALS
-- =============================================

CREATE TABLE signals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coin_id VARCHAR(100) REFERENCES coins(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('entry', 'exit', 'hold')),
    direction VARCHAR(20) CHECK (direction IN ('long', 'short')),
    confidence INTEGER CHECK (confidence >= 0 AND confidence <= 100),
    
    -- Price targets
    entry_price DECIMAL(20, 8),
    current_price_at_signal DECIMAL(20, 8),
    target_price DECIMAL(20, 8),
    stop_loss_price DECIMAL(20, 8),
    
    -- Analysis
    reasoning TEXT NOT NULL,
    technical_summary TEXT,
    sentiment_summary TEXT,
    news_summary TEXT,
    
    -- Metadata
    timeframe VARCHAR(20), -- 'short-term', 'medium-term', 'long-term'
    risk_reward_ratio DECIMAL(5, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    
    -- Performance tracking
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'hit_target', 'hit_stop', 'expired', 'invalidated')),
    actual_outcome DECIMAL(10, 4), -- percentage gain/loss
    closed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_signals_coin_id ON signals(coin_id);
CREATE INDEX idx_signals_created_at ON signals(created_at DESC);
CREATE INDEX idx_signals_status ON signals(status);

-- =============================================
-- USER DATA
-- =============================================

CREATE TABLE watchlists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    coin_id VARCHAR(100) REFERENCES coins(id) ON DELETE CASCADE,
    alerts_enabled BOOLEAN DEFAULT true,
    price_alert_above DECIMAL(20, 8),
    price_alert_below DECIMAL(20, 8),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, coin_id)
);

CREATE TABLE portfolios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) DEFAULT 'Main Portfolio',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE portfolio_holdings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_id UUID REFERENCES portfolios(id) ON DELETE CASCADE,
    coin_id VARCHAR(100) REFERENCES coins(id) ON DELETE CASCADE,
    quantity DECIMAL(30, 8) NOT NULL,
    average_buy_price DECIMAL(20, 8),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(portfolio_id, coin_id)
);

CREATE TABLE portfolio_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_id UUID REFERENCES portfolios(id) ON DELETE CASCADE,
    coin_id VARCHAR(100) REFERENCES coins(id) ON DELETE CASCADE,
    type VARCHAR(10) NOT NULL CHECK (type IN ('buy', 'sell', 'transfer')),
    quantity DECIMAL(30, 8) NOT NULL,
    price_per_unit DECIMAL(20, 8) NOT NULL,
    total_value DECIMAL(20, 8) NOT NULL,
    fee DECIMAL(20, 8) DEFAULT 0,
    notes TEXT,
    transaction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- ALERTS & NOTIFICATIONS
-- =============================================

CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'price', 'signal', 'news', 'portfolio'
    coin_id VARCHAR(100) REFERENCES coins(id) ON DELETE SET NULL,
    signal_id UUID REFERENCES signals(id) ON DELETE SET NULL,
    
    -- Alert configuration
    condition JSONB, -- flexible condition storage
    
    -- Status
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'triggered', 'disabled')),
    triggered_at TIMESTAMP WITH TIME ZONE,
    
    -- Delivery
    channels TEXT[] DEFAULT ARRAY['in_app'], -- 'in_app', 'email', 'push', 'webhook'
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    alert_id UUID REFERENCES alerts(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_unread ON notifications(user_id, read) WHERE read = false;

-- =============================================
-- AI CHAT HISTORY
-- =============================================

CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

CREATE INDEX idx_coins_market_cap_rank ON coins(market_cap_rank);
CREATE INDEX idx_coins_last_updated ON coins(last_updated);
CREATE INDEX idx_price_history_coin_timestamp ON coin_price_history(coin_id, timestamp DESC);
CREATE INDEX idx_watchlists_user_id ON watchlists(user_id);
CREATE INDEX idx_alerts_user_status ON alerts(user_id, status);
CREATE INDEX idx_chat_messages_session ON chat_messages(session_id, created_at);
```

---

## External APIs

### Crypto Price Data

#### CoinGecko API

- **Free Tier**: 10-30 calls/minute
- **Endpoints Used**:
  - `/coins/markets` - List coins with market data
  - `/coins/{id}` - Detailed coin data
  - `/coins/{id}/market_chart` - Historical data
  - `/simple/price` - Quick price lookup
  - `/global` - Global market data

```typescript
// Example: Fetch top 100 coins
const response = await fetch(
  'https://api.coingecko.com/api/v3/coins/markets?' +
  'vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=true'
);
```

#### CoinMarketCap API (Backup)

- **Free Tier**: 333 calls/day
- **Use Case**: Backup data source, additional metrics

### News

CoinGecko API includes news data alongside price information, providing a unified data source for both market data and news.

### Social & Sentiment (Optional)

#### LunarCrush API

- **Features**: Social metrics, influencer tracking, sentiment
- **Use Case**: Social volume, engagement metrics

### AI

#### Anthropic Claude API

- **Model**: claude-sonnet-4-20250514 (recommended for balance of speed/quality)
- **Use Cases**: Analysis, signal generation, chat, summarization

---

## AI Integration

### Analysis Prompt Template

```typescript
const ANALYSIS_SYSTEM_PROMPT = `You are CryptoSage AI, an expert cryptocurrency analyst. 
Your role is to provide objective, data-driven analysis of cryptocurrencies.

Guidelines:
- Be concise but thorough
- Always acknowledge uncertainty
- Never guarantee profits
- Consider multiple factors: technical, sentiment, news, fundamentals
- Provide actionable insights with clear reasoning
- Use risk ratings consistently (1-10 scale)
- Always mention relevant risks

Output format: JSON (specified per request)`;

const generateCoinAnalysis = async (coinData: CoinData) => {
  const prompt = `Analyze this cryptocurrency for potential investment:

COIN: ${coinData.symbol} (${coinData.name})
CURRENT PRICE: $${coinData.price}
MARKET CAP: $${formatNumber(coinData.marketCap)} (#${coinData.rank})
24H CHANGE: ${coinData.change24h}%
7D CHANGE: ${coinData.change7d}%
VOLUME (24H): $${formatNumber(coinData.volume)}
VOLUME/MCAP RATIO: ${(coinData.volume / coinData.marketCap * 100).toFixed(2)}%

TECHNICAL INDICATORS (Daily):
- RSI (14): ${coinData.indicators.rsi} ${getRSISignal(coinData.indicators.rsi)}
- MACD: ${coinData.indicators.macd > 0 ? 'Bullish' : 'Bearish'} (${coinData.indicators.macd.toFixed(4)})
- Price vs 50 MA: ${coinData.price > coinData.indicators.ma50 ? 'Above' : 'Below'} ($${coinData.indicators.ma50})
- Price vs 200 MA: ${coinData.price > coinData.indicators.ma200 ? 'Above' : 'Below'} ($${coinData.indicators.ma200})
- Bollinger Position: ${getBollingerPosition(coinData)}

RECENT NEWS SENTIMENT:
${coinData.recentNews.map(n => `- "${n.title}" (${n.sentiment}, ${n.timeAgo})`).join('\n')}

SOCIAL METRICS:
- Social Volume: ${coinData.socialVolume} (${coinData.socialVolumeChange > 0 ? '+' : ''}${coinData.socialVolumeChange}%)
- Social Sentiment: ${coinData.socialSentiment}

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

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: ANALYSIS_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }]
  });

  return JSON.parse(response.content[0].text);
};
```

### Signal Generation Prompt

```typescript
const generateSignal = async (coin: CoinWithAnalysis) => {
  const prompt = `Based on the following data, determine if there's a valid trading signal:

${JSON.stringify(coin, null, 2)}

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
  "reason": "Why no signal",
  "watchConditions": ["What would trigger a signal"]
}`;

  // ... API call
};
```

### News Summarization Prompt

```typescript
const summarizeNews = async (articles: NewsArticle[]) => {
  const prompt = `Summarize these crypto news articles into a brief market update:

${articles.map(a => `TITLE: ${a.title}\nSOURCE: ${a.source}\nSUMMARY: ${a.summary}`).join('\n\n')}

Provide:
{
  "marketSummary": "2-3 sentence overview of market conditions",
  "keyDevelopments": [
    { "headline": "...", "impact": "bullish|bearish|neutral", "coins": ["BTC", "ETH"] }
  ],
  "sentiment": "bullish" | "bearish" | "neutral",
  "watchlist": ["coins to watch based on news"]
}`;

  // ... API call
};
```

### Chat Assistant Prompt

```typescript
const CHAT_SYSTEM_PROMPT = `You are CryptoSage AI Assistant, a helpful crypto market analyst.

You have access to:
- Real-time price data for major cryptocurrencies
- Recent news and sentiment analysis
- Technical indicators
- Historical signals and their performance

Guidelines:
- Be helpful and conversational
- Provide data-driven insights
- Always remind users this is not financial advice
- If asked about specific coins, use the available data
- Be honest about uncertainty
- Don't make price predictions with specific numbers

When users ask about specific coins, format key data clearly.
When giving opinions, explain your reasoning.`;
```

---

## Project Structure

```
cryptosage/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── page.tsx                 # Main dashboard
│   │   ├── coins/
│   │   │   ├── page.tsx             # Coin listings
│   │   │   └── [id]/
│   │   │       └── page.tsx         # Individual coin page
│   │   ├── news/
│   │   │   └── page.tsx             # News feed
│   │   ├── signals/
│   │   │   └── page.tsx             # Signals list
│   │   ├── portfolio/
│   │   │   └── page.tsx             # Portfolio tracker
│   │   ├── watchlist/
│   │   │   └── page.tsx             # User watchlist
│   │   ├── alerts/
│   │   │   └── page.tsx             # Alerts management
│   │   ├── chat/
│   │   │   └── page.tsx             # AI chat interface
│   │   └── layout.tsx               # Dashboard layout
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts
│   │   ├── coins/
│   │   │   ├── route.ts             # GET coins list
│   │   │   └── [id]/
│   │   │       └── route.ts         # GET coin details
│   │   ├── news/
│   │   │   └── route.ts
│   │   ├── signals/
│   │   │   └── route.ts
│   │   ├── portfolio/
│   │   │   └── route.ts
│   │   ├── watchlist/
│   │   │   └── route.ts
│   │   ├── alerts/
│   │   │   └── route.ts
│   │   ├── chat/
│   │   │   └── route.ts             # Streaming chat endpoint
│   │   └── cron/
│   │       ├── update-prices/
│   │       │   └── route.ts
│   │       ├── fetch-news/
│   │       │   └── route.ts
│   │       └── generate-signals/
│   │           └── route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                          # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   ├── charts/
│   │   ├── price-chart.tsx
│   │   ├── mini-chart.tsx
│   │   └── indicator-chart.tsx
│   ├── coins/
│   │   ├── coin-card.tsx
│   │   ├── coin-table.tsx
│   │   ├── coin-details.tsx
│   │   └── coin-analysis.tsx
│   ├── news/
│   │   ├── news-card.tsx
│   │   ├── news-feed.tsx
│   │   └── news-filters.tsx
│   ├── signals/
│   │   ├── signal-card.tsx
│   │   ├── signal-list.tsx
│   │   └── signal-details.tsx
│   ├── portfolio/
│   │   ├── holdings-table.tsx
│   │   ├── portfolio-chart.tsx
│   │   └── add-transaction.tsx
│   ├── chat/
│   │   ├── chat-interface.tsx
│   │   ├── chat-message.tsx
│   │   └── chat-input.tsx
│   ├── dashboard/
│   │   ├── market-overview.tsx
│   │   ├── top-movers.tsx
│   │   ├── recent-signals.tsx
│   │   └── watchlist-widget.tsx
│   ├── layout/
│   │   ├── header.tsx
│   │   ├── sidebar.tsx
│   │   ├── mobile-nav.tsx
│   │   └── footer.tsx
│   └── shared/
│       ├── price-badge.tsx
│       ├── sentiment-badge.tsx
│       ├── loading-skeleton.tsx
│       └── error-boundary.tsx
├── lib/
│   ├── api/
│   │   ├── coingecko.ts
│   │   ├── cryptopanic.ts
│   │   ├── claude.ts
│   │   └── lunarcrush.ts
│   ├── services/
│   │   ├── coin-service.ts
│   │   ├── news-service.ts
│   │   ├── signal-service.ts
│   │   ├── analysis-service.ts
│   │   ├── portfolio-service.ts
│   │   └── alert-service.ts
│   ├── db/
│   │   ├── index.ts                 # Database client
│   │   ├── schema.prisma            # Prisma schema
│   │   └── queries/
│   │       ├── coins.ts
│   │       ├── signals.ts
│   │       └── users.ts
│   ├── utils/
│   │   ├── formatters.ts
│   │   ├── calculations.ts
│   │   ├── technical-analysis.ts
│   │   └── validators.ts
│   ├── hooks/
│   │   ├── use-coins.ts
│   │   ├── use-signals.ts
│   │   ├── use-portfolio.ts
│   │   └── use-realtime.ts
│   ├── auth.ts                      # Clerk utilities
│   ├── redis.ts                     # Redis client
│   └── constants.ts
├── types/
│   ├── coin.ts
│   ├── signal.ts
│   ├── news.ts
│   ├── portfolio.ts
│   └── api.ts
├── public/
│   ├── icons/
│   └── images/
├── .env.local
├── .env.example
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── README.md
```

---

## Development Phases

### Phase 1: Foundation (Week 1-2)

**Goals**: Basic infrastructure, authentication, coin data display

**Tasks**:
- [x] Initialize Next.js 16 project with TypeScript
- [ ] Set up TailwindCSS and shadcn/ui
- [ ] Configure Neon database with Prisma
- [ ] Set up Clerk authentication
- [ ] Create basic layout (header, sidebar, responsive)
- [ ] Set up CoinGecko API integration
- [ ] Build coin listing page with basic table
- [ ] Implement Redis caching for API responses
- [ ] Create individual coin page (basic)
- [ ] Set up Vercel deployment pipeline

**Deliverables**:
- Working authentication flow
- Coin listing with prices and 24h change
- Basic coin detail page
- Responsive layout

### Phase 2: News & Sentiment (Week 3-4)

**Goals**: News aggregation, sentiment display, search

**Tasks**:
- [ ] Integrate CoinGecko news endpoints
- [ ] Build news fetching cron job
- [ ] Create news database schema and storage
- [ ] Implement basic sentiment scoring
- [ ] Build news feed UI with filters
- [ ] Add news to coin detail pages
- [ ] Implement semantic search with pgvector
- [ ] Create news card and list components
- [ ] Add "related coins" tagging

**Deliverables**:
- News feed page with filtering
- Sentiment indicators on news
- News section on coin pages
- Search functionality

### Phase 3: AI Integration (Week 5-6)

**Goals**: Claude API integration, analysis generation, signals

**Tasks**:
- [ ] Set up Anthropic Claude API client
- [ ] Build analysis prompt templates
- [ ] Create analysis generation service
- [ ] Implement signal generation logic
- [ ] Add technical indicator calculations
- [ ] Build cron job for automated analysis
- [ ] Create signal display components
- [ ] Add AI analysis to coin pages
- [ ] Implement opportunity scoring
- [ ] Build signal history tracking

**Deliverables**:
- AI analysis on coin pages
- Signal generation system
- Opportunity scores displayed
- Signal feed page

### Phase 4: User Features (Week 7-8)

**Goals**: Watchlists, alerts, portfolio tracking

**Tasks**:
- [ ] Build watchlist CRUD functionality
- [ ] Create alert system infrastructure
- [ ] Implement price alert triggers
- [ ] Add signal notification system
- [ ] Set up email notifications (Resend)
- [ ] Build portfolio tracker UI
- [ ] Implement transaction logging
- [ ] Create portfolio analytics
- [ ] Add P&L calculations
- [ ] Build notification center

**Deliverables**:
- Functional watchlist
- Alert creation and management
- Portfolio tracking
- Notification system

### Phase 5: Polish & Enhancement (Week 9-10)

**Goals**: AI chat, performance, UX improvements

**Tasks**:
- [ ] Build AI chat interface
- [ ] Implement streaming responses
- [ ] Add chat history storage
- [ ] Performance optimization (caching, lazy loading)
- [ ] Mobile responsiveness refinement
- [ ] Add PWA support
- [ ] Implement error boundaries
- [ ] Add loading skeletons
- [ ] Create onboarding flow
- [ ] Write documentation

**Deliverables**:
- AI chat feature
- Polished, fast UI
- PWA with push notifications
- Documentation

### Phase 6: Launch & Iterate (Ongoing)

**Tasks**:
- [ ] Beta testing with users
- [ ] Bug fixes and improvements
- [ ] Signal performance tracking
- [ ] A/B testing features
- [ ] Add more data sources
- [ ] Consider premium tier

---

## Environment Variables

```bash
# .env.example

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=CryptoSage

# Database (Neon)
DATABASE_URL=postgresql://...

# Authentication (Clerk)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=xxx
CLERK_SECRET_KEY=xxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Redis (Upstash)
UPSTASH_REDIS_REST_URL=xxx
UPSTASH_REDIS_REST_TOKEN=xxx

# APIs - Crypto Data & News
COINGECKO_API_KEY=xxx          # For prices and news

# APIs - Social (Optional)
LUNARCRUSH_API_KEY=xxx

# AI
ANTHROPIC_API_KEY=xxx

# Email
RESEND_API_KEY=xxx

# Analytics (Optional)
NEXT_PUBLIC_POSTHOG_KEY=xxx
SENTRY_DSN=xxx

# Cron Secret (for securing cron endpoints)
CRON_SECRET=xxx
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Neon database account
- Clerk account
- Redis instance (or Upstash account)
- Anthropic API key

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/cryptosage.git
cd cryptosage

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your values

# Set up database
pnpm db:push    # Push schema to database
pnpm db:seed    # Optional: seed initial data

# Run development server
pnpm dev
```

### Initial Setup Tasks

1. **Create Neon Database**
   - Go to neon.tech
   - Create new project
   - Run SQL schema from this document
   - Enable pgvector extension

2. **Set up Clerk Authentication**
   - Go to clerk.com
   - Create new application
   - Configure sign-in methods (email, Google, etc.)
   - Copy API keys to environment variables

3. **Set up Upstash Redis**
   - Go to upstash.com
   - Create new Redis database
   - Copy REST URL and token

4. **Get API Keys**
   - CoinGecko: https://www.coingecko.com/en/api
   - Anthropic: https://console.anthropic.com/

5. **Configure Vercel Cron**
   - Add cron jobs in vercel.json:
   ```json
   {
     "crons": [
       {
         "path": "/api/cron/update-prices",
         "schedule": "*/5 * * * *"
       },
       {
         "path": "/api/cron/fetch-news",
         "schedule": "*/30 * * * *"
       },
       {
         "path": "/api/cron/generate-signals",
         "schedule": "*/15 * * * *"
       }
     ]
   }
   ```

---

## Deployment

### Vercel Deployment

```bash
# Install Vercel CLI
pnpm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
# Enable cron jobs in project settings
```

### Production Checklist

- [ ] All environment variables set in Vercel
- [ ] Database migrations applied
- [ ] Redis connected
- [ ] Cron jobs configured
- [ ] Error tracking enabled (Sentry)
- [ ] Analytics configured
- [ ] Domain configured
- [ ] SSL enabled (automatic with Vercel)
- [ ] Rate limiting implemented
- [ ] Monitoring set up

---

## Legal Considerations

### Required Disclaimers

Add these disclaimers prominently in the app:

```
DISCLAIMER: CryptoSage is for informational purposes only and does not 
constitute financial advice. Cryptocurrency investments are highly volatile 
and risky. Always do your own research (DYOR) and consult with a qualified 
financial advisor before making investment decisions. Past performance of 
signals does not guarantee future results. Never invest more than you can 
afford to lose.
```

### Terms of Service Should Include

- Not financial advice
- No guarantees on signal accuracy
- User assumes all investment risk
- Data provided "as-is"
- Limitation of liability

### Privacy Policy Should Address

- What data is collected
- How data is used
- Third-party services used
- Data retention policy
- User rights (deletion, export)

---

## Future Enhancements

### Version 2.0 Ideas

- **Backtesting Engine**: Test signals against historical data
- **Social Trading**: Follow top performers, copy signals
- **Advanced Charts**: TradingView integration
- **DeFi Integration**: Track DeFi positions, yield farming
- **On-chain Analytics**: Whale tracking, smart money flows
- **Multi-exchange Support**: Connect exchange accounts
- **Mobile App**: React Native app
- **API Access**: Let users build on your signals
- **Premium Tier**: Advanced features, more signals, API access

### Monetization Options

- Freemium model (basic free, premium for advanced)
- Signal subscription
- API access for developers
- Affiliate partnerships with exchanges
- Premium data/research reports

---

## Support & Resources

### Documentation Links

- [Next.js Docs](https://nextjs.org/docs)
- [Neon Docs](https://neon.tech/docs)
- [Clerk Docs](https://clerk.com/docs)
- [Anthropic Claude Docs](https://docs.anthropic.com)
- [CoinGecko API Docs](https://www.coingecko.com/en/api/documentation)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [shadcn/ui Docs](https://ui.shadcn.com)

---

## License

MIT License - feel free to use and modify for your own projects.

---

**Built with ❤️ and AI**