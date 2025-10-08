'use client';

import React from 'react';
import { AppointmentsTable } from '@/components/admin/appointments/appointments-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';

export default function AppointmentsPage() {
  const { appointments, isLoading, refetchMembers } = useAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          Appointments
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          View and manage all user-submitted appointment requests.
        </p>
      </div>
      
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <AppointmentsTable data={appointments} onRefresh={refetchMembers} />
      )}
    </div>
  );
}
