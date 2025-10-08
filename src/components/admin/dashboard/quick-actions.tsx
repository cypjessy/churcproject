'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, CalendarPlus, UserPlus } from 'lucide-react';

const actions = [
  {
    title: 'Add New Member',
    href: '/admin/members', // Changed to members list, no dedicated new page
    icon: UserPlus,
  },
  {
    title: 'Create New Event',
    href: '/admin/events', // Changed to events list
    icon: CalendarPlus,
  },
  {
    title: 'Upload Sermon',
    href: '/admin/sermons', // Changed to sermons list
    icon: PlusCircle,
  },
];

// Note: This component is simplified as the primary actions are now on the respective pages.
// It can be enhanced later to trigger the sheets directly from the dashboard.
export function QuickActions() {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-white/20 shadow-md">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((action) => (
          <Button
            key={action.title}
            asChild
            variant="outline"
            className="h-20 text-lg justify-start p-6 bg-slate-50/10 hover:bg-slate-100/20 dark:bg-slate-800/50 dark:hover:bg-slate-800/80 border-white/20"
          >
            <Link href={action.href}>
              <action.icon className="h-6 w-6 mr-4 text-primary" />
              {action.title}
            </Link>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
