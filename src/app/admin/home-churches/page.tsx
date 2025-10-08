'use client';

import React from 'react';
import { HomeChurchesTable } from '@/components/admin/home-churches/home-churches-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';

export default function HomeChurchesPage() {
  const { homeChurches, isLoading } = useAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          Home Churches
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Manage and view all registered home church groups.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : (
        <HomeChurchesTable data={homeChurches} />
      )}
    </div>
  );
}
