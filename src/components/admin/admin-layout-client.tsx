'use client';

import React from 'react';
import { useAdminContext } from '@/contexts/admin-context';
import { cn } from '@/lib/utils';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { AdminHeader } from '@/components/admin/admin-header';

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSidebarOpen } = useAdminContext();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <AdminSidebar />
      <div
        className={cn(
          'transition-[margin-left] duration-300 ease-in-out',
          isSidebarOpen ? 'lg:ml-64' : 'lg:ml-20'
        )}
      >
        <AdminHeader />
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
