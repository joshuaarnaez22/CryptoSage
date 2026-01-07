import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Zap, Newspaper } from 'lucide-react';

// Mock data - will be replaced with real API data
const marketStats = {
  totalMarketCap: '$2.14T',
  marketCapChange: '+2.4%',
  totalVolume: '$89.2B',
  btcDominance: '52.1%',
  fearGreedIndex: 65,
  fearGreedLabel: 'Greed',
};

const topMovers = [
  { symbol: 'BTC', name: 'Bitcoin', price: '$67,234', change: '+3.2%', isUp: true },
  { symbol: 'ETH', name: 'Ethereum', price: '$3,456', change: '+2.8%', isUp: true },
  { symbol: 'SOL', name: 'Solana', price: '$142.50', change: '-1.4%', isUp: false },
  { symbol: 'XRP', name: 'XRP', price: '$0.62', change: '+5.1%', isUp: true },
];

const recentSignals = [
  { coin: 'BTC', type: 'entry', direction: 'long', confidence: 85, time: '2h ago' },
  { coin: 'ETH', type: 'hold', direction: null, confidence: 72, time: '4h ago' },
  { coin: 'SOL', type: 'exit', direction: 'long', confidence: 78, time: '6h ago' },
];

const latestNews = [
  { title: 'Bitcoin ETF sees record inflows as institutional interest grows', time: '1h ago', sentiment: 'bullish' },
  { title: 'Fed signals potential rate cuts, crypto markets react positively', time: '3h ago', sentiment: 'bullish' },
  { title: 'Ethereum L2 adoption hits new milestone with 10M daily transactions', time: '5h ago', sentiment: 'neutral' },
];

export default function DashboardPage() {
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
            <div className="text-2xl font-bold">{marketStats.totalMarketCap}</div>
            <p className="text-xs text-green-500">{marketStats.marketCapChange} from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">24h Volume</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{marketStats.totalVolume}</div>
            <p className="text-xs text-muted-foreground">Across all exchanges</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">BTC Dominance</CardTitle>
            <svg className="h-4 w-4 text-muted-foreground" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{marketStats.btcDominance}</div>
            <p className="text-xs text-muted-foreground">Market share</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fear & Greed</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{marketStats.fearGreedIndex}</div>
            <p className="text-xs text-orange-500">{marketStats.fearGreedLabel}</p>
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
            <CardDescription>24h price changes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topMovers.map((coin) => (
                <div key={coin.symbol} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                      {coin.symbol.slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-medium">{coin.symbol}</p>
                      <p className="text-xs text-muted-foreground">{coin.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{coin.price}</p>
                    <p className={`text-xs ${coin.isUp ? 'text-green-500' : 'text-red-500'}`}>
                      {coin.change}
                    </p>
                  </div>
                </div>
              ))}
            </div>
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
            <div className="space-y-4">
              {recentSignals.map((signal, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                      {signal.coin}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            signal.type === 'entry'
                              ? 'default'
                              : signal.type === 'exit'
                              ? 'destructive'
                              : 'secondary'
                          }
                          className="text-xs"
                        >
                          {signal.type.toUpperCase()}
                        </Badge>
                        {signal.direction && (
                          <span className="text-xs text-muted-foreground">
                            {signal.direction}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{signal.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{signal.confidence}%</p>
                    <p className="text-xs text-muted-foreground">confidence</p>
                  </div>
                </div>
              ))}
            </div>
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
            <div className="space-y-4">
              {latestNews.map((news, i) => (
                <div key={i} className="space-y-1">
                  <p className="text-sm font-medium leading-tight">{news.title}</p>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        news.sentiment === 'bullish'
                          ? 'border-green-500 text-green-500'
                          : news.sentiment === 'bearish'
                          ? 'border-red-500 text-red-500'
                          : ''
                      }`}
                    >
                      {news.sentiment}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{news.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Disclaimer */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <p className="text-xs text-muted-foreground text-center">
            <strong>Disclaimer:</strong> CryptoSage is for informational purposes only and does not constitute financial advice.
            Cryptocurrency investments are highly volatile and risky. Always do your own research (DYOR) before making investment decisions.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
