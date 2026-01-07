'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Coins,
  Newspaper,
  Signal,
  Wallet,
  Star,
  Bell,
  MessageSquare,
  Settings,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

const mainNavItems = [
  {
    title: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Coins',
    href: '/coins',
    icon: Coins,
  },
  {
    title: 'Signals',
    href: '/signals',
    icon: Signal,
  },
  {
    title: 'News',
    href: '/news',
    icon: Newspaper,
  },
];

const userNavItems = [
  {
    title: 'Watchlist',
    href: '/watchlist',
    icon: Star,
  },
  {
    title: 'Portfolio',
    href: '/portfolio',
    icon: Wallet,
  },
  {
    title: 'Alerts',
    href: '/alerts',
    icon: Bell,
  },
  {
    title: 'AI Chat',
    href: '/chat',
    icon: MessageSquare,
  },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className={cn('flex flex-col h-full', className)}>
      <ScrollArea className="flex-1 px-3 py-4">
        {/* Market Overview Card */}
        <div className="mb-6 p-3 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span className="text-xs font-medium">Market</span>
          </div>
          <div className="text-2xl font-bold">$2.1T</div>
          <div className="text-xs text-muted-foreground">
            <span className="text-green-500">+2.4%</span> 24h
          </div>
        </div>

        {/* Main Navigation */}
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground px-2 mb-2">
            MAIN
          </p>
          {mainNavItems.map((item) => (
            <Button
              key={item.href}
              variant={pathname === item.href ? 'secondary' : 'ghost'}
              className={cn(
                'w-full justify-start gap-3',
                pathname === item.href && 'bg-secondary'
              )}
              asChild
            >
              <Link href={item.href}>
                <item.icon className="h-4 w-4" />
                {item.title}
              </Link>
            </Button>
          ))}
        </div>

        <Separator className="my-4" />

        {/* User Navigation */}
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground px-2 mb-2">
            YOUR STUFF
          </p>
          {userNavItems.map((item) => (
            <Button
              key={item.href}
              variant={pathname === item.href ? 'secondary' : 'ghost'}
              className={cn(
                'w-full justify-start gap-3',
                pathname === item.href && 'bg-secondary'
              )}
              asChild
            >
              <Link href={item.href}>
                <item.icon className="h-4 w-4" />
                {item.title}
              </Link>
            </Button>
          ))}
        </div>
      </ScrollArea>

      {/* Bottom settings */}
      <div className="border-t p-3">
        <Button variant="ghost" className="w-full justify-start gap-3" asChild>
          <Link href="/settings">
            <Settings className="h-4 w-4" />
            Settings
          </Link>
        </Button>
      </div>
    </div>
  );
}
