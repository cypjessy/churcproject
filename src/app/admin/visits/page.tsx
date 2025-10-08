
'use client';

import React from 'react';
import { VisitsTable } from '@/components/admin/visits/visits-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';

export default function VisitsPage() {
  const { visits, isLoading } = useAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-green-800 to-green-600 dark:from-green-400 dark:to-green-300 bg-clip-text text-transparent">
          Planned Visits
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Review and manage all planned visits from new visitors.
        </p>
      </div>
      
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <VisitsTable data={visits} />
      )}
    </div>
  );
}
