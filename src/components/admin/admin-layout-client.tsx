
'use client';

import React from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { cn } from '@/lib/utils';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { AdminHeader } from '@/components/admin/admin-header';
import { Sheet, SheetContent } from '@/components/ui/sheet';

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSidebarOpen, setSidebarOpen } = useAdmin();

  return (
    <div className="min-h-screen w-full bg-slate-100 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
        <AdminSidebar />
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={isSidebarOpen && window.innerWidth < 1024} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="p-0 w-72 border-r-0">
          <AdminSidebar />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-72">
        <AdminHeader />
        <main className="py-10">
          <div className="px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
