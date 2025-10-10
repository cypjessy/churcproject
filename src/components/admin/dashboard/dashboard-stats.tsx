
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
  onlineAttendance: { _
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
          <Card key={i} className="bg-white">
            <CardContent className="p-6">
              <Skeleton className="h-24 bg-gray-200" />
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
            className="bg-white hover:shadow-xl transition-all duration-200"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {config.label}
                  </p>
                  <p className="text-3xl font-bold text-gray-800 mt-1">
                    {value}
                  </p>
                </div>
                <div className={`p-3 rounded-lg bg-gray-100`}>
                  <Icon className="h-6 w-6 text-gray-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
