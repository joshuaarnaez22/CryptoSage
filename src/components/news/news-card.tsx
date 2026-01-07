'use client';

import { formatDistanceToNow } from 'date-fns';
import { ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { NewsArticle } from '@/types';

interface NewsCardProps {
  article: NewsArticle;
  variant?: 'default' | 'compact';
}

export function NewsCard({ article, variant = 'default' }: NewsCardProps) {
  const sentimentConfig = {
    positive: {
      icon: TrendingUp,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/50',
      label: 'Bullish',
    },
    negative: {
      icon: TrendingDown,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/50',
      label: 'Bearish',
    },
    neutral: {
      icon: Minus,
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
      borderColor: 'border-muted',
      label: 'Neutral',
    },
  };

  const sentiment = article.sentimentLabel || 'neutral';
  const config = sentimentConfig[sentiment];
  const SentimentIcon = config.icon;

  const timeAgo = article.publishedAt
    ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })
    : 'Recently';

  if (variant === 'compact') {
    return (
      <div className="flex items-start gap-3 py-3 border-b last:border-0">
        <div className={`p-1.5 rounded ${config.bgColor}`}>
          <SentimentIcon className={`h-3.5 w-3.5 ${config.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium hover:underline line-clamp-2"
          >
            {article.title}
          </a>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-muted-foreground">{article.source}</span>
            <span className="text-xs text-muted-foreground">•</span>
            <span className="text-xs text-muted-foreground">{timeAgo}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Badge
                variant="outline"
                className={`${config.borderColor} ${config.color} text-xs`}
              >
                <SentimentIcon className="h-3 w-3 mr-1" />
                {config.label}
              </Badge>
              {article.importanceScore && article.importanceScore >= 80 && (
                <Badge variant="secondary" className="text-xs">
                  Important
                </Badge>
              )}
            </div>

            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group"
            >
              <h3 className="font-semibold text-base mb-2 group-hover:underline line-clamp-2">
                {article.title}
                <ExternalLink className="inline-block h-3.5 w-3.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h3>
            </a>

            {article.summary && (
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                {article.summary}
              </p>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{article.source}</span>
                <span>•</span>
                <span>{timeAgo}</span>
              </div>

              {article.relatedCoins.length > 0 && (
                <div className="flex items-center gap-1">
                  {article.relatedCoins.slice(0, 3).map((coin) => (
                    <Badge
                      key={coin}
                      variant="secondary"
                      className="text-xs uppercase"
                    >
                      {coin.slice(0, 3)}
                    </Badge>
                  ))}
                  {article.relatedCoins.length > 3 && (
                    <span className="text-xs text-muted-foreground">
                      +{article.relatedCoins.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {article.imageUrl && (
            <div className="hidden sm:block w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src={article.imageUrl}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Skeleton loader for news card
export function NewsCardSkeleton({ variant = 'default' }: { variant?: 'default' | 'compact' }) {
  if (variant === 'compact') {
    return (
      <div className="flex items-start gap-3 py-3 border-b last:border-0 animate-pulse">
        <div className="w-7 h-7 rounded bg-muted" />
        <div className="flex-1">
          <div className="h-4 bg-muted rounded w-3/4 mb-2" />
          <div className="h-3 bg-muted rounded w-1/3" />
        </div>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 animate-pulse">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <div className="flex gap-2 mb-2">
              <div className="h-5 w-16 bg-muted rounded" />
            </div>
            <div className="h-5 bg-muted rounded w-full mb-2" />
            <div className="h-5 bg-muted rounded w-2/3 mb-3" />
            <div className="h-4 bg-muted rounded w-full mb-2" />
            <div className="h-4 bg-muted rounded w-3/4 mb-3" />
            <div className="flex justify-between">
              <div className="h-3 bg-muted rounded w-24" />
              <div className="flex gap-1">
                <div className="h-5 w-10 bg-muted rounded" />
                <div className="h-5 w-10 bg-muted rounded" />
              </div>
            </div>
          </div>
          <div className="hidden sm:block w-24 h-24 rounded-lg bg-muted" />
        </div>
      </CardContent>
    </Card>
  );
}
