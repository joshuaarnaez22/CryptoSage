'use client';

import { useState } from 'react';
import {
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Pause,
  Filter,
  TrendingUp,
  TrendingDown,
  Target,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { SignalCard, SignalCardSkeleton } from '@/components/signals';
import { useSignals } from '@/lib/hooks/use-signals';

type SignalTypeFilter = 'all' | 'entry' | 'exit' | 'hold';

export default function SignalsPage() {
  const [typeFilter, setTypeFilter] = useState<SignalTypeFilter>('all');

  const { data, isLoading, error } = useSignals({
    type: typeFilter === 'all' ? undefined : typeFilter,
    status: 'active',
    limit: 50,
  });

  // Calculate stats
  const stats = {
    total: data?.signals.length || 0,
    entry: data?.signals.filter((s) => s.type === 'entry').length || 0,
    exit: data?.signals.filter((s) => s.type === 'exit').length || 0,
    hold: data?.signals.filter((s) => s.type === 'hold').length || 0,
    avgConfidence: data?.signals.length
      ? Math.round(
          data.signals.reduce((sum, s) => sum + s.confidence, 0) /
            data.signals.length
        )
      : 0,
    bullish: data?.signals.filter((s) => s.direction === 'long').length || 0,
    bearish: data?.signals.filter((s) => s.direction === 'short').length || 0,
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Zap className="h-8 w-8" />
          AI Trading Signals
        </h1>
        <p className="text-muted-foreground">
          AI-generated entry and exit signals with confidence scores
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Signals</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              {stats.entry} entry, {stats.exit} exit, {stats.hold} hold
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgConfidence}%</div>
            <p className="text-xs text-muted-foreground">
              Across all active signals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bullish Signals</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              {stats.bullish}
            </div>
            <p className="text-xs text-muted-foreground">Long positions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bearish Signals</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              {stats.bearish}
            </div>
            <p className="text-xs text-muted-foreground">Short positions</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-4">
        {/* Signals List - 3 columns */}
        <div className="lg:col-span-3 space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Filter by type:</span>
                </div>
                <Tabs
                  value={typeFilter}
                  onValueChange={(v) => setTypeFilter(v as SignalTypeFilter)}
                >
                  <TabsList>
                    <TabsTrigger value="all" className="text-xs">
                      All ({stats.total})
                    </TabsTrigger>
                    <TabsTrigger value="entry" className="text-xs">
                      <ArrowUpRight className="h-3 w-3 mr-1 text-green-500" />
                      Entry
                    </TabsTrigger>
                    <TabsTrigger value="exit" className="text-xs">
                      <ArrowDownRight className="h-3 w-3 mr-1 text-red-500" />
                      Exit
                    </TabsTrigger>
                    <TabsTrigger value="hold" className="text-xs">
                      <Pause className="h-3 w-3 mr-1 text-yellow-500" />
                      Hold
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardContent>
          </Card>

          {/* Signals */}
          <div className="space-y-4">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <SignalCardSkeleton key={i} />
              ))
            ) : error ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">
                    Failed to load signals. Please try again later.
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
            ) : data?.signals.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <Zap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    No active signals found with the selected filter.
                  </p>
                </CardContent>
              </Card>
            ) : (
              data?.signals.map((signal) => (
                <SignalCard key={signal.id} signal={signal} />
              ))
            )}
          </div>
        </div>

        {/* Sidebar - 1 column */}
        <div className="space-y-6">
          {/* Signal Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Signal Distribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <SignalTypeBar
                label="Entry"
                count={stats.entry}
                total={stats.total}
                color="bg-green-500"
                icon={<ArrowUpRight className="h-3 w-3" />}
              />
              <SignalTypeBar
                label="Hold"
                count={stats.hold}
                total={stats.total}
                color="bg-yellow-500"
                icon={<Pause className="h-3 w-3" />}
              />
              <SignalTypeBar
                label="Exit"
                count={stats.exit}
                total={stats.total}
                color="bg-red-500"
                icon={<ArrowDownRight className="h-3 w-3" />}
              />
            </CardContent>
          </Card>

          {/* Understanding Signals */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Understanding Signals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded bg-green-500/10 flex items-center justify-center flex-shrink-0">
                  <ArrowUpRight className="h-3 w-3 text-green-500" />
                </div>
                <div>
                  <p className="font-medium">Entry Signal</p>
                  <p className="text-xs text-muted-foreground">
                    Favorable conditions to open a position
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded bg-yellow-500/10 flex items-center justify-center flex-shrink-0">
                  <Pause className="h-3 w-3 text-yellow-500" />
                </div>
                <div>
                  <p className="font-medium">Hold Signal</p>
                  <p className="text-xs text-muted-foreground">
                    Maintain current position, wait for clarity
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded bg-red-500/10 flex items-center justify-center flex-shrink-0">
                  <ArrowDownRight className="h-3 w-3 text-red-500" />
                </div>
                <div>
                  <p className="font-medium">Exit Signal</p>
                  <p className="text-xs text-muted-foreground">
                    Consider closing position or taking profits
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Disclaimer */}
          <Card className="bg-muted/50">
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">
                <strong>Disclaimer:</strong> These AI-generated signals are for
                informational purposes only. Always do your own research and
                consider your risk tolerance before trading.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SignalTypeBar({
  label,
  count,
  total,
  color,
  icon,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
  icon: React.ReactNode;
}) {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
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
