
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
    <Card className="bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-gray-800">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action) => (
          <Button
            key={action.title}
            variant="outline"
            className="h-20 text-lg justify-start p-6 bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700 transition-all duration-200"
            onClick={action.onClick}
          >
            <action.icon className="h-6 w-6 mr-4 text-purple-600" />
            {action.title}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
