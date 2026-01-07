'use client';

import { ReactNode, useState } from 'react';
import { Header, Sidebar, MobileNav } from '@/components/layout';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header onMenuClick={() => setMobileNavOpen(true)} />

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex w-64 border-r bg-background h-[calc(100vh-3.5rem)] sticky top-14">
          <Sidebar />
        </aside>

        {/* Mobile Navigation */}
        <MobileNav open={mobileNavOpen} onOpenChange={setMobileNavOpen} />

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
