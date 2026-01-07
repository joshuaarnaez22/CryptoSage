# CryptoSage - Setup Todo List

## Phase 1: Project Initialization ✅

- [x] Initialize Next.js 16 project with TypeScript (`npx create-next-app@latest`)
- [x] Install and configure TailwindCSS
- [x] Install and set up shadcn/ui components
- [x] Create `.env.local` from environment template
- [x] Set up project folder structure

## Phase 2: Database & Auth Setup ✅

- [x] Set up Neon project and get database connection string
- [x] Install database client (`prisma`, `@prisma/client`)
- [x] Create Prisma schema and run migrations
- [x] Enable pgvector extension in Neon
- [x] Set up Clerk project and get API keys
- [x] Install Clerk (`@clerk/nextjs`)
- [x] Configure Clerk middleware and providers

## Phase 3: Core Dependencies ✅

- [x] Install Upstash Redis client (`@upstash/redis`)
- [x] Install Anthropic SDK (`@anthropic-ai/sdk`)
- [x] Install charting library (`recharts`)
- [x] Install TanStack Query (`@tanstack/react-query`)
- [x] Install form handling (`react-hook-form`, `zod`)

## Phase 4: API Integrations ✅

- [x] Create CoinGecko API client (prices + news)
- [x] Create Claude AI service
- [x] Set up Redis caching layer
- [x] Create API routes (/api/coins, /api/market, /api/search)
- [x] Update TanStack Query hooks to use internal API

## Phase 5: Basic UI Layout ✅

- [x] Create root layout with providers
- [x] Build header component
- [x] Build sidebar navigation
- [x] Create responsive mobile navigation
- [x] Set up basic dashboard page structure

---

## Phase 6: News & Sentiment ✅

- [x] Create news service with AI sentiment analysis
- [x] Create news API routes (/api/news, /api/news/summary)
- [x] Add TanStack Query hooks for news
- [x] Build news card components with sentiment badges
- [x] Build news feed page with sentiment filters
- [x] Create AI-powered market summary component
- [x] Update dashboard with live news feed
- [ ] _(Future)_ Implement semantic search with pgvector
- [ ] _(Future)_ Build news fetching cron job

## Phase 7: AI Integration ✅

- [x] Set up unified AI service (Claude + OpenAI fallback)
- [x] Build analysis prompt templates
- [x] Create analysis generation service
- [x] Implement signal generation logic
- [x] Add technical indicator calculations (RSI, MACD, Bollinger, etc.)
- [x] Create signals API routes (/api/signals)
- [x] Create signal display components
- [x] Build signals page with filters
- [x] Update dashboard with live signals
- [ ] _(Future)_ Build cron job for automated analysis

## Phase 8: User Features

- [ ] Build watchlist CRUD functionality
- [ ] Create alert system infrastructure
- [ ] Implement price alert triggers
- [ ] Set up email notifications (Resend)
- [ ] Build portfolio tracker UI
- [ ] Implement transaction logging
- [ ] Create portfolio analytics

## Phase 9: Polish & Launch

- [ ] Build AI chat interface
- [ ] Implement streaming responses
- [ ] Performance optimization
- [ ] Mobile responsiveness refinement
- [ ] Add PWA support
- [ ] Error boundaries and loading states
- [ ] Documentation
