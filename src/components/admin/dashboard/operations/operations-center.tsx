'use client';

import React from 'react';
import { RecentAppointments } from './recent-appointments';
import { PlannedVisits } from './planned-visits';
import { ManagementActions } from './management-actions';

export function OperationsCenter({ data }: { data: any }) {
  if (!data) return null;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <RecentAppointments appointments={data.appointments || []} />
        <PlannedVisits visits={data.visits || []} />
      </div>
      <ManagementActions />
    </div>
  );
}
