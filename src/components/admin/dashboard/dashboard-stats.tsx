
'use client';

import React from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, 
  Calendar, 
  Home, 
  UserPlus, 
  Church,
  TrendingUp,
  Eye
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const statConfigs = {
  totalMembers: { 
    label: 'Total Members', 
    icon: Users, 
    color: 'blue',
  },
  physicalAttendance: { 
    label: 'Physical', 
    icon: Eye, 
    color: 'purple',
  },
  onlineAttendance: {
    label: 'Online', 
    icon: TrendingUp, 
    color: 'cyan',
  },
  totalFamilies: {
    label: 'Total Families',
    icon: Home,
    color: 'teal',
  },
  pendingAppointments: { 
    label: 'Pending Appointments', 
    icon: Calendar, 
    color: 'amber',
  },
  unreadVisits: { 
    label: 'Planned Visits', 
    icon: UserPlus, 
    color: 'green',
  },
};

export function DashboardStats() {
  const { stats, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const displayStats = [
    'totalMembers',
    'physicalAttendance',
    'onlineAttendance',
    'totalFamilies',
    'pendingAppointments',
    'unreadVisits',
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {displayStats.map((statKey) => {
        const config = statConfigs[statKey as keyof typeof statConfigs];
        if (!config) return null;
        const Icon = config.icon;
        const value = stats[statKey as keyof typeof stats];
        
        return (
          <Card 
            key={statKey}
            className="bg-card hover:bg-muted transition-colors duration-200"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {config.label}
                  </p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {value}
                  </p>
                </div>
                <div className={'p-3 rounded-lg bg-background'}>
                  <Icon className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
