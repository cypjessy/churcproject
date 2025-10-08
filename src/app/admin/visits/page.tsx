
'use client';

import React from 'react';
import { VisitsTable } from '@/components/admin/visits/visits-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

export default function VisitsPage() {
  const { visits, isLoading } = useAdmin();

  const renderSkeleton = () => (
     <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
        <div className="p-6">
            <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        </div>
     </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-teal-400 bg-clip-text text-transparent">
          Planned Visits
        </h1>
        <p className="text-slate-400 mt-2">
          Review and manage all planned visits from new visitors.
        </p>
      </div>
      
      {isLoading ? renderSkeleton() : <VisitsTable data={visits} />}
    </div>
  );
}
