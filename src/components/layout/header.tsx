'use client';

import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import { Bell, Search, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

// Check if mock data is enabled
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

interface HeaderProps {
  onMenuClick?: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14  justify-between px-4 ">
        {/* Mobile menu button */}
        <div className='flex items-center gap-4'>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle menu</span>
          </Button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground text-sm font-bold">CS</span>
            </div>
            <span className="hidden sm:inline-block">CryptoSage</span>
          </Link>

          {/* Data source badge */}
          <Badge
            variant={USE_MOCK_DATA ? 'secondary' : 'default'}
            className={`hidden sm:inline-flex text-xs ${USE_MOCK_DATA ? 'bg-yellow-500/20 text-yellow-600 hover:bg-yellow-500/30' : 'bg-green-500/20 text-green-600 hover:bg-green-500/30'}`}
          >
            {USE_MOCK_DATA ? 'Mock Data' : 'Live Data'}
          </Badge>
          {/* Search */}
          <div className="flex-1 max-w-md mx-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search coins, news..."
                className="pl-8 w-full"
              />
            </div>
          </div>
        </div>



        {/* Right side actions */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />
            <span className="sr-only">Notifications</span>
          </Button>

          {/* User menu */}
          <UserButton
            appearance={{
              elements: {
                avatarBox: 'h-8 w-8',
              },
            }}
          />
        </div>
      </div>
    </header>
  );
}
