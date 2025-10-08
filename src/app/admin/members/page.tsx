'use client';

import React from 'react';
import { MembersTable } from '@/components/admin/members/members-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';

export default function MembersPage() {
  const { members, isLoading } = useAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-800 to-purple-600 dark:from-purple-400 dark:to-purple-300 bg-clip-text text-transparent">
          Church Members
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          View, search, and manage all registered members.
        </p>
      </div>
      
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      ) : (
        <MembersTable data={members} />
      )}
    </div>
  );
}
