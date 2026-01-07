'use client';

import Link from 'next/link';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Zap, Newspaper, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { NewsCard, NewsCardSkeleton } from '@/components/news';
import { SignalCardCompact } from '@/components/signals';
import { useCoins } from '@/lib/hooks/use-coins';
import { useTrendingNews } from '@/lib/hooks/use-news';
import { useSignals } from '@/lib/hooks/use-signals';

// Format large numbers
function formatNumber(num: number): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
}

// Format percentage
function formatPercent(num: number): string {
  const sign = num >= 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
}

export default function DashboardPage() {
  const { data: coins, isLoading: coinsLoading } = useCoins(1, 10);
  const { data: newsData, isLoading: newsLoading } = useTrendingNews(5);
  const { data: signalsData, isLoading: signalsLoading } = useSignals({ limit: 5 });

  // Calculate market stats from coins
  const marketStats = coins
    ? {
        totalMarketCap: coins.reduce((sum, c) => sum + (c.marketCap || 0), 0),
        totalVolume: coins.reduce((sum, c) => sum + (c.totalVolume || 0), 0),
        btcDominance: coins.find((c) => c.symbol === 'BTC')
          ? ((coins.find((c) => c.symbol === 'BTC')!.marketCap /
              coins.reduce((sum, c) => sum + (c.marketCap || 0), 0)) *
              100)
          : 0,
        avgChange:
          coins.reduce((sum, c) => sum + (c.priceChangePercentage24h || 0), 0) /
          coins.length,
      }
    : null;

  // Get top movers (highest absolute change)
  const topMovers = coins
    ? [...coins]
        .sort(
          (a, b) =>
            Math.abs(b.priceChangePercentage24h || 0) -
            Math.abs(a.priceChangePercentage24h || 0)
        )
        .slice(0, 4)
    : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Your crypto market overview and AI-powered insights
        </p>
      </div>

      {/* Market Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Market Cap</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {coinsLoading ? (
              <div className="h-8 w-24 bg-muted rounded animate-pulse" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {marketStats ? formatNumber(marketStats.totalMarketCap) : '--'}
                </div>
                <p
                  className={`text-xs ${
                    (marketStats?.avgChange || 0) >= 0
                      ? 'text-green-500'
                      : 'text-red-500'
                  }`}
                >
                  {marketStats ? formatPercent(marketStats.avgChange) : '--'} avg
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">24h Volume</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {coinsLoading ? (
              <div className="h-8 w-24 bg-muted rounded animate-pulse" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {marketStats ? formatNumber(marketStats.totalVolume) : '--'}
                </div>
                <p className="text-xs text-muted-foreground">Across all exchanges</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">BTC Dominance</CardTitle>
            <svg
              className="h-4 w-4 text-muted-foreground"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
            </svg>
          </CardHeader>
          <CardContent>
            {coinsLoading ? (
              <div className="h-8 w-16 bg-muted rounded animate-pulse" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {marketStats ? `${marketStats.btcDominance.toFixed(1)}%` : '--'}
                </div>
                <p className="text-xs text-muted-foreground">Market share</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Market Trend</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {coinsLoading ? (
              <div className="h-8 w-16 bg-muted rounded animate-pulse" />
            ) : (
              <>
                <div className="text-2xl font-bold flex items-center gap-1">
                  {(marketStats?.avgChange || 0) >= 0 ? (
                    <TrendingUp className="h-6 w-6 text-green-500" />
                  ) : (
                    <TrendingDown className="h-6 w-6 text-red-500" />
                  )}
                </div>
                <p
                  className={`text-xs ${
                    (marketStats?.avgChange || 0) >= 0
                      ? 'text-green-500'
                      : 'text-red-500'
                  }`}
                >
                  {(marketStats?.avgChange || 0) >= 0 ? 'Bullish' : 'Bearish'} (24h)
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Top Movers */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Top Movers
            </CardTitle>
            <CardDescription>Biggest 24h price changes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {coinsLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between animate-pulse"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-muted" />
                        <div>
                          <div className="h-4 w-12 bg-muted rounded mb-1" />
                          <div className="h-3 w-16 bg-muted rounded" />
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="h-4 w-16 bg-muted rounded mb-1" />
                        <div className="h-3 w-12 bg-muted rounded" />
                      </div>
                    </div>
                  ))
                : topMovers.map((coin) => (
                    <Link
                      key={coin.id}
                      href={`/coins/${coin.id}`}
                      className="flex items-center justify-between hover:bg-muted/50 -mx-2 px-2 py-1 rounded-lg transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={coin.image}
                          alt={coin.name}
                          className="h-8 w-8 rounded-full"
                        />
                        <div>
                          <p className="font-medium">{coin.symbol}</p>
                          <p className="text-xs text-muted-foreground">{coin.name}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          ${coin.currentPrice.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: coin.currentPrice < 1 ? 6 : 2,
                          })}
                        </p>
                        <p
                          className={`text-xs ${
                            (coin.priceChangePercentage24h || 0) >= 0
                              ? 'text-green-500'
                              : 'text-red-500'
                          }`}
                        >
                          {formatPercent(coin.priceChangePercentage24h || 0)}
                        </p>
                      </div>
                    </Link>
                  ))}
            </div>
            <Button variant="ghost" className="w-full mt-4" asChild>
              <Link href="/coins">
                View all coins
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Signals */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Recent Signals
            </CardTitle>
            <CardDescription>AI-generated trading signals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {signalsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-3 border-b last:border-0 animate-pulse"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-muted" />
                      <div>
                        <div className="h-4 w-16 bg-muted rounded mb-1" />
                        <div className="h-3 w-12 bg-muted rounded" />
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="h-4 w-10 bg-muted rounded mb-1" />
                      <div className="h-3 w-14 bg-muted rounded" />
                    </div>
                  </div>
                ))
              ) : signalsData?.signals.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No active signals
                </p>
              ) : (
                signalsData?.signals.slice(0, 4).map((signal) => (
                  <SignalCardCompact key={signal.id} signal={signal} />
                ))
              )}
            </div>
            <Button variant="ghost" className="w-full mt-4" asChild>
              <Link href="/signals">
                View all signals
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Latest News */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Newspaper className="h-5 w-5" />
              Latest News
            </CardTitle>
            <CardDescription>Market-moving headlines</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {newsLoading
                ? Array.from({ length: 3 }).map((_, i) => (
                    <NewsCardSkeleton key={i} variant="compact" />
                  ))
                : newsData?.articles.slice(0, 4).map((article) => (
                    <NewsCard
                      key={article.id}
                      article={article}
                      variant="compact"
                    />
                  ))}
            </div>
            <Button variant="ghost" className="w-full mt-4" asChild>
              <Link href="/news">
                View all news
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Disclaimer */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <p className="text-xs text-muted-foreground text-center">
            <strong>Disclaimer:</strong> CryptoSage is for informational purposes
            only and does not constitute financial advice. Cryptocurrency investments
            are highly volatile and risky. Always do your own research (DYOR) before
            making investment decisions.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
