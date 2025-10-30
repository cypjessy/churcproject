
'use client';

import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      {/* Welcome Card Skeleton */}
      <Skeleton className="h-24 w-full" />
      
      {/* Header Skeleton */}
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>

      {/* Live Metrics Skeleton */}
      <Skeleton className="h-20 w-full" />
      
      {/* Stats Cards Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <Skeleton className="h-96 xl:col-span-2" />
        <Skeleton className="h-96" />
      </div>

      {/* Activity and Allocation Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
         <Skeleton className="h-[450px] lg:col-span-3" />
         <Skeleton className="h-[450px] lg:col-span-2" />
      </div>

      {/* Quick Actions Skeleton */}
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
