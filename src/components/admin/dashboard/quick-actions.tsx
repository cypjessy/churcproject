
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, CalendarPlus, UserPlus, Home } from 'lucide-react';
import { useAdmin } from '@/contexts/admin-context';

export function QuickActions() {
  const {
    setAddMemberSheetOpen,
    setCreateEventSheetOpen,
    setUploadSermonSheetOpen,
    setAddHomeChurchSheetOpen,
  } = useAdmin();

  const actions = [
    {
      title: 'Add New Member',
      icon: UserPlus,
      onClick: () => setAddMemberSheetOpen(true),
    },
    {
      title: 'Create New Event',
      icon: CalendarPlus,
      onClick: () => setCreateEventSheetOpen(true),
    },
    {
      title: 'Upload Sermon',
      icon: PlusCircle,
      onClick: () => setUploadSermonSheetOpen(true),
    },
    {
      title: 'Add Home Church',
      icon: Home,
      onClick: () => setAddHomeChurchSheetOpen(true),
    }
  ];

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-white/20 shadow-md">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action) => (
          <Button
            key={action.title}
            variant="outline"
            className="h-20 text-lg justify-start p-6 bg-slate-50/10 hover:bg-slate-100/20 dark:bg-slate-800/50 dark:hover:bg-slate-800/80 border-white/20 transition-all duration-200 hover:scale-105"
            onClick={action.onClick}
          >
            <action.icon className="h-6 w-6 mr-4 text-primary" />
            {action.title}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
