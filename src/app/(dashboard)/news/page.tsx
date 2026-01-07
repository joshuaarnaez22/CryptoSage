'use client';

import { useState } from 'react';
import { Newspaper, TrendingUp, TrendingDown, Minus, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NewsCard, NewsCardSkeleton, MarketSummary } from '@/components/news';
import { useNews } from '@/lib/hooks/use-news';

type SentimentFilter = 'all' | 'positive' | 'negative' | 'neutral';

export default function NewsPage() {
  const [sentimentFilter, setSentimentFilter] = useState<SentimentFilter>('all');

  const { data, isLoading, error } = useNews({
    sentiment: sentimentFilter === 'all' ? undefined : sentimentFilter,
    limit: 50,
  });

  const sentimentCounts = {
    all: data?.total || 0,
    positive: data?.articles.filter((a) => a.sentimentLabel === 'positive').length || 0,
    negative: data?.articles.filter((a) => a.sentimentLabel === 'negative').length || 0,
    neutral: data?.articles.filter((a) => a.sentimentLabel === 'neutral').length || 0,
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Newspaper className="h-8 w-8" />
          News & Sentiment
        </h1>
        <p className="text-muted-foreground">
          AI-powered news analysis and market sentiment tracking
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* News Feed - 2 columns */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Filter by sentiment:</span>
                </div>
                <Tabs
                  value={sentimentFilter}
                  onValueChange={(v) => setSentimentFilter(v as SentimentFilter)}
                >
                  <TabsList>
                    <TabsTrigger value="all" className="text-xs">
                      All ({sentimentCounts.all})
                    </TabsTrigger>
                    <TabsTrigger value="positive" className="text-xs">
                      <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                      Bullish
                    </TabsTrigger>
                    <TabsTrigger value="negative" className="text-xs">
                      <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                      Bearish
                    </TabsTrigger>
                    <TabsTrigger value="neutral" className="text-xs">
                      <Minus className="h-3 w-3 mr-1" />
                      Neutral
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardContent>
          </Card>

          {/* News List */}
          <div className="space-y-4">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => <NewsCardSkeleton key={i} />)
            ) : error ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">
                    Failed to load news. Please try again later.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => window.location.reload()}
                  >
                    Retry
                  </Button>
                </CardContent>
              </Card>
            ) : data?.articles.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">
                    No news articles found with the selected filter.
                  </p>
                </CardContent>
              </Card>
            ) : (
              data?.articles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))
            )}
          </div>

          {/* Load More */}
          {data?.hasMore && (
            <div className="flex justify-center pt-4">
              <Button variant="outline">Load More</Button>
            </div>
          )}
        </div>

        {/* Sidebar - 1 column */}
        <div className="space-y-6">
          {/* AI Market Summary */}
          <MarketSummary />

          {/* Sentiment Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sentiment Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <SentimentBar
                  label="Bullish"
                  count={sentimentCounts.positive}
                  total={sentimentCounts.all}
                  color="bg-green-500"
                />
                <SentimentBar
                  label="Neutral"
                  count={sentimentCounts.neutral}
                  total={sentimentCounts.all}
                  color="bg-gray-400"
                />
                <SentimentBar
                  label="Bearish"
                  count={sentimentCounts.negative}
                  total={sentimentCounts.all}
                  color="bg-red-500"
                />
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold">{data?.total || 0}</p>
                  <p className="text-xs text-muted-foreground">Total Articles</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-500">
                    {sentimentCounts.positive}
                  </p>
                  <p className="text-xs text-muted-foreground">Bullish</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-500">
                    {sentimentCounts.negative}
                  </p>
                  <p className="text-xs text-muted-foreground">Bearish</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-muted-foreground">
                    {sentimentCounts.neutral}
                  </p>
                  <p className="text-xs text-muted-foreground">Neutral</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SentimentBar({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="text-muted-foreground">
          {count} ({percentage.toFixed(0)}%)
        </span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
