'use client';

import { formatDistanceToNow } from 'date-fns';
import {
  ArrowUpRight,
  ArrowDownRight,
  Pause,
  Target,
  ShieldAlert,
  Clock,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { Signal } from '@/types';

interface SignalCardProps {
  signal: Signal;
  showCoin?: boolean;
}

export function SignalCard({ signal, showCoin = true }: SignalCardProps) {
  const typeConfig = {
    entry: {
      icon: ArrowUpRight,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500',
      label: 'ENTRY',
    },
    exit: {
      icon: ArrowDownRight,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500',
      label: 'EXIT',
    },
    hold: {
      icon: Pause,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500',
      label: 'HOLD',
    },
  };

  const config = typeConfig[signal.type];
  const TypeIcon = config.icon;

  const timeAgo = formatDistanceToNow(new Date(signal.createdAt), {
    addSuffix: true,
  });

  const expiresIn = signal.expiresAt
    ? formatDistanceToNow(new Date(signal.expiresAt), { addSuffix: false })
    : null;

  // Calculate risk/reward if available
  const riskReward =
    signal.entryPrice && signal.targetPrice && signal.stopLossPrice
      ? (
          (signal.targetPrice - signal.entryPrice) /
          (signal.entryPrice - signal.stopLossPrice)
        ).toFixed(2)
      : null;

  return (
    <Card className={`border-l-4 ${config.borderColor}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {showCoin && (
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-bold text-sm uppercase">
                {signal.coinId.slice(0, 3)}
              </div>
            )}
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Badge className={`${config.bgColor} ${config.color} border-0`}>
                  <TypeIcon className="h-3 w-3 mr-1" />
                  {config.label}
                </Badge>
                {signal.direction && (
                  <Badge variant="outline" className="text-xs">
                    {signal.direction === 'long' ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {signal.direction.toUpperCase()}
                  </Badge>
                )}
              </CardTitle>
              {showCoin && (
                <p className="text-sm text-muted-foreground capitalize">
                  {signal.coinId}
                </p>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1">
              <span className="text-2xl font-bold">{signal.confidence}%</span>
            </div>
            <p className="text-xs text-muted-foreground">confidence</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Confidence bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Signal Strength</span>
            <span>{signal.confidence}%</span>
          </div>
          <Progress
            value={signal.confidence}
            className={`h-2 ${
              signal.confidence >= 80
                ? '[&>div]:bg-green-500'
                : signal.confidence >= 65
                ? '[&>div]:bg-yellow-500'
                : '[&>div]:bg-red-500'
            }`}
          />
        </div>

        {/* Price targets */}
        {(signal.entryPrice || signal.targetPrice || signal.stopLossPrice) && (
          <div className="grid grid-cols-3 gap-2 text-center">
            {signal.entryPrice && (
              <div className="p-2 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground">Entry</p>
                <p className="font-semibold text-sm">
                  ${signal.entryPrice.toLocaleString()}
                </p>
              </div>
            )}
            {signal.targetPrice && (
              <div className="p-2 rounded-lg bg-green-500/10">
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <Target className="h-3 w-3" /> Target
                </p>
                <p className="font-semibold text-sm text-green-500">
                  ${signal.targetPrice.toLocaleString()}
                </p>
              </div>
            )}
            {signal.stopLossPrice && (
              <div className="p-2 rounded-lg bg-red-500/10">
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <ShieldAlert className="h-3 w-3" /> Stop
                </p>
                <p className="font-semibold text-sm text-red-500">
                  ${signal.stopLossPrice.toLocaleString()}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Risk/Reward */}
        {riskReward && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Risk/Reward Ratio</span>
            <Badge variant="outline" className="font-mono">
              1:{riskReward}
            </Badge>
          </div>
        )}

        {/* Reasoning */}
        <p className="text-sm text-muted-foreground">{signal.reasoning}</p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{timeAgo}</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {signal.timeframe}
            </Badge>
            {expiresIn && (
              <span className="text-muted-foreground">
                Expires in {expiresIn}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Compact version for dashboard
export function SignalCardCompact({ signal }: { signal: Signal }) {
  const typeConfig = {
    entry: { color: 'text-green-500', bg: 'bg-green-500/10' },
    exit: { color: 'text-red-500', bg: 'bg-red-500/10' },
    hold: { color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  };

  const config = typeConfig[signal.type];
  const timeAgo = formatDistanceToNow(new Date(signal.createdAt), {
    addSuffix: true,
  });

  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0">
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold uppercase">
          {signal.coinId.slice(0, 3)}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Badge className={`${config.bg} ${config.color} border-0 text-xs`}>
              {signal.type.toUpperCase()}
            </Badge>
            {signal.direction && (
              <span className="text-xs text-muted-foreground">
                {signal.direction}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">{timeAgo}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-medium">{signal.confidence}%</p>
        <p className="text-xs text-muted-foreground">confidence</p>
      </div>
    </div>
  );
}

// Skeleton loader
export function SignalCardSkeleton() {
  return (
    <Card className="border-l-4 border-muted">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-muted" />
            <div>
              <div className="h-5 w-20 bg-muted rounded mb-1" />
              <div className="h-4 w-16 bg-muted rounded" />
            </div>
          </div>
          <div className="text-right">
            <div className="h-8 w-12 bg-muted rounded mb-1" />
            <div className="h-3 w-16 bg-muted rounded" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 animate-pulse">
        <div className="h-2 bg-muted rounded" />
        <div className="grid grid-cols-3 gap-2">
          <div className="h-14 bg-muted rounded" />
          <div className="h-14 bg-muted rounded" />
          <div className="h-14 bg-muted rounded" />
        </div>
        <div className="h-12 bg-muted rounded" />
        <div className="h-4 bg-muted rounded w-1/2" />
      </CardContent>
    </Card>
  );
}
