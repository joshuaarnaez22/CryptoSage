# CryptoSage - Claude Code Guide

## Project Overview

CryptoSage is an AI-powered cryptocurrency intelligence platform that aggregates news, analyzes market conditions, and provides actionable entry/exit signals for crypto trading.

## Tech Stack

- **Framework**: Next.js 16 (App Router) with TypeScript
- **Styling**: TailwindCSS + shadcn/ui
- **Database**: PostgreSQL (Neon) with pgvector for semantic search
- **Caching**: Upstash Redis + TanStack Query (client-side)
- **Auth**: Clerk
- **AI**: Claude API (primary) + OpenAI (fallback)
- **Data Fetching**: TanStack Query (React Query)
- **Charts**: TradingView Lightweight Charts / Recharts
- **Background Jobs**: Vercel Cron
- **Hosting**: Vercel

## Project Structure

```
cryptosage/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Auth pages (login, register)
│   ├── (dashboard)/       # Main app pages
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── charts/           # Chart components
│   ├── coins/            # Coin-related components
│   ├── news/             # News components
│   ├── signals/          # Signal components
│   └── layout/           # Layout components
├── lib/                   # Utilities and services
│   ├── api/              # External API clients
│   ├── services/         # Business logic
│   ├── db/               # Database queries
│   └── utils/            # Helper functions
└── types/                # TypeScript types
```

## Core Features

1. **Dashboard** - Market overview, Fear & Greed Index, watchlist
2. **News Aggregation** - AI-summarized news with sentiment analysis
3. **Coin Discovery** - Listings with technical indicators and AI analysis
4. **Signal Engine** - AI-generated entry/exit signals with confidence scores
5. **Alerts** - Price and signal notifications (email, push, webhook)
6. **Portfolio Tracker** - Holdings, P&L, rebalancing suggestions
7. **AI Chat** - Conversational market Q&A

## External APIs

- **CoinGecko** - Price data, market info, and crypto news
- **LunarCrush** - Social sentiment metrics (optional)
- **Anthropic Claude** - AI analysis and chat

## Commands

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm db:push      # Push Prisma schema to database
pnpm db:generate  # Generate Prisma client
pnpm db:seed      # Seed initial data
pnpm lint         # Run linter
```

---

## Environment Variables Required

```bash
# Neon Database
DATABASE_URL=

# Clerk Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Redis
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# APIs
COINGECKO_API_KEY=

# AI (Claude primary, OpenAI fallback)
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
AI_PRIMARY_PROVIDER=claude  # claude or openai

# Development Settings
NEXT_PUBLIC_USE_MOCK_DATA=false  # Set to 'true' to use mock data for news/signals

# Email
RESEND_API_KEY=
```

## Key Files Reference

- `project-plan.md` - Full project specification and database schema
- `todo.md` - Setup and development task list
- `.env.example` - Environment variable template
- `vercel.json` - Cron job configuration
