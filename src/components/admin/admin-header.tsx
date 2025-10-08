
'use client';

import React from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import { UserNav } from '@/components/admin/user-nav';

export function AdminHeader() {
  const { toggleSidebar } = useAdmin();

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-x-6 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg px-4 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="-m-2.5 p-2.5 text-slate-700 dark:text-slate-300 lg:hidden"
        onClick={toggleSidebar}
      >
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </Button>

      {/* Separator */}
      <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 lg:hidden" aria-hidden="true" />

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6 justify-end items-center">
        <UserNav />
      </div>
    </header>
  );
}
