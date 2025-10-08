'use client';

import React from 'react';
import Link from 'next/link';
import { EventsTable } from '@/components/admin/events/events-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export default function EventsPage() {
  const { events, isLoading } = useAdmin();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-800 to-cyan-600 dark:from-cyan-400 dark:to-cyan-300 bg-clip-text text-transparent">
            Church Events
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            View, create, and manage all church events.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/events/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create New Event
          </Link>
        </Button>
      </div>
      
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <EventsTable data={events} />
      )}
    </div>
  );
}
