'use client';

import { TrendingUp, TrendingDown, Minus, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useMarketSummary } from '@/lib/hooks/use-news';

export function MarketSummary() {
  const { data, isLoading, error } = useMarketSummary();

  if (isLoading) {
    return <MarketSummarySkeleton />;
  }

  if (error || !data) {
    return null;
  }

  const sentimentConfig = {
    bullish: {
      icon: TrendingUp,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    bearish: {
      icon: TrendingDown,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
    },
    neutral: {
      icon: Minus,
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
    },
  };

  const config = sentimentConfig[data.overallSentiment];
  const SentimentIcon = config.icon;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          AI Market Summary
          <Badge
            variant="outline"
            className={`ml-auto ${config.color} capitalize`}
          >
            <SentimentIcon className="h-3 w-3 mr-1" />
            {data.overallSentiment}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{data.summary}</p>

        {data.topStories.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
              Top Stories
            </h4>
            <ul className="space-y-2">
              {data.topStories.slice(0, 3).map((story, index) => (
                <li key={index} className="text-sm">
                  <span className="font-medium">{story.title}</span>
                  <span className="text-muted-foreground"> - {story.impact}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {data.coinsToWatch.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
              Coins to Watch
            </h4>
            <div className="flex flex-wrap gap-1">
              {data.coinsToWatch.map((coin) => (
                <Badge key={coin} variant="secondary" className="text-xs uppercase">
                  {coin}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function MarketSummarySkeleton() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 bg-muted rounded animate-pulse" />
          <div className="h-5 w-32 bg-muted rounded animate-pulse" />
          <div className="ml-auto h-5 w-16 bg-muted rounded animate-pulse" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4 animate-pulse">
        <div className="space-y-2">
          <div className="h-4 w-full bg-muted rounded" />
          <div className="h-4 w-3/4 bg-muted rounded" />
        </div>
        <div>
          <div className="h-3 w-20 bg-muted rounded mb-2" />
          <div className="space-y-2">
            <div className="h-4 w-full bg-muted rounded" />
            <div className="h-4 w-5/6 bg-muted rounded" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
