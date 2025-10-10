
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, CalendarClock, UserCheck, Home, Clapperboard, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function ManagementActions() {
    const router = useRouter();

    const actions = [
        { title: "Manage Members", icon: Users, path: "/admin/members", color: "text-blue-400" },
        { title: "Manage Appointments", icon: CalendarClock, path: "/admin/appointments", color: "text-amber-400" },
        { title: "Manage Visits", icon: UserCheck, path: "/admin/visits", color: "text-green-400" },
        { title: "Manage Home Churches", icon: Home, path: "/admin/home-churches", color: "text-purple-400" },
        { title: "Manage Events", icon: Calendar, path: "/admin/events", color: "text-red-400" },
        { title: "Manage Sermons", icon: Clapperboard, path: "/admin/sermons", color: "text-orange-400" },
    ];

  return (
    <Card className="bg-slate-900/50 border-slate-700/50">
      <CardHeader>
        <CardTitle className="text-white">Management Center</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {actions.map(action => (
            <Button 
                key={action.path}
                variant="outline"
                className={`flex flex-col items-center justify-center h-24 sm:h-28 gap-2 p-2 text-center border-slate-700 bg-slate-800/50 hover:bg-slate-800 text-slate-300 hover:text-white`}
                onClick={() => router.push(action.path)}
            >
                <action.icon className={`h-6 w-6 sm:h-8 sm:w-8 ${action.color}`} />
                <span className="text-xs sm:text-sm font-semibold">{action.title}</span>
            </Button>
        ))}
      </CardContent>
    </Card>
  );
}
