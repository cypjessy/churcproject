'use client';

import React from 'react';
import { useAdminContext } from '@/contexts/admin-context';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';
import { UserNav } from '@/components/admin/user-nav';

export function AdminHeader() {
  const { isSidebarOpen, toggleSidebar } = useAdminContext();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
        <Button
            size="icon"
            variant="outline"
            className="lg:hidden"
            onClick={toggleSidebar}
        >
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            <span className="sr-only">Toggle Menu</span>
        </Button>
      <div className="ml-auto flex items-center gap-2">
        <UserNav />
      </div>
    </header>
  );
}
