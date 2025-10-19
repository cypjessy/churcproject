'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Users, Calendar, CheckSquare, Briefcase } from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';

export function UsheringDashboard() {
  const { ushers, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-32" />)}
      </div>
    )
  }

  const adultUshers = ushers?.filter(u => u.category === 'adult').length || 0;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Ushers</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{ushers?.length || 0}</div>
          <p className="text-xs text-muted-foreground">active members</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Adult Ushers</CardTitle>
          <Briefcase className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{adultUshers}</div>
          <p className="text-xs text-muted-foreground">members from the adult category</p>
        </CardContent>
      </Card>
    </div>
  );
}
