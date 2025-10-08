
'use client';

import React from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, 
  Calendar, 
  MessageSquare, 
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
    gradient: 'from-blue-500 to-cyan-500'
  },
  men: { 
    label: 'Men', 
    icon: Users, 
    color: 'blue',
    gradient: 'from-blue-500 to-indigo-500'
  },
  women: { 
    label: 'Women', 
    icon: Users, 
    color: 'pink',
    gradient: 'from-pink-500 to-rose-500'
  },
  youth: { 
    label: 'Youth', 
    icon: UserPlus, 
    color: 'green',
    gradient: 'from-green-500 to-emerald-500'
  },
  kids: { 
    label: 'Kids', 
    icon: UserPlus, 
    color: 'amber',
    gradient: 'from-amber-500 to-orange-500'
  },
  physicalAttendance: { 
    label: 'Physical', 
    icon: Eye, 
    color: 'purple',
    gradient: 'from-purple-500 to-violet-500'
  },
  onlineAttendance: { 
    label: 'Online', 
    icon: TrendingUp, 
    color: 'cyan',
    gradient: 'from-cyan-500 to-blue-500'
  },
  pendingAppointments: { 
    label: 'Pending Appointments', 
    icon: Calendar, 
    color: 'amber',
    gradient: 'from-amber-500 to-yellow-500'
  },
  unreadChats: { 
    label: 'Unread Chats', 
    icon: MessageSquare, 
    color: 'blue',
    gradient: 'from-blue-500 to-sky-500'
  },
  unreadVisits: { 
    label: 'Planned Visits', 
    icon: Home, 
    color: 'green',
    gradient: 'from-green-500 to-teal-500'
  },
  upcomingEvents: { 
    label: 'Upcoming Events', 
    icon: Calendar, 
    color: 'purple',
    gradient: 'from-purple-500 to-fuchsia-500'
  },
  homeChurches: { 
    label: 'Home Churches', 
    icon: Church, 
    color: 'red',
    gradient: 'from-red-500 to-pink-500'
  },
  totalFamilies: {
    label: 'Total Families',
    icon: Home,
    color: 'teal',
    gradient: 'from-teal-500 to-cyan-500'
  }
};

export function DashboardStats() {
  const { stats, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardContent className="p-6">
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-8 w-12 mb-2" />
              <Skeleton className="h-3 w-32" />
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
    'unreadChats',
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6">
      {displayStats.map((statKey) => {
        const config = statConfigs[statKey as keyof typeof statConfigs];
        if (!config) return null;
        const Icon = config.icon;
        const value = stats[statKey as keyof typeof stats];
        
        return (
          <Card 
            key={statKey}
            className="bg-white/10 backdrop-blur-lg border border-white/20 hover:shadow-lg transition-all duration-200 hover:scale-105"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-300 dark:text-slate-400">
                    {config.label}
                  </p>
                  <p className="text-2xl font-bold text-white dark:text-white mt-1">
                    {value}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-400 mt-1">
                    Updated just now
                  </p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-br ${config.gradient}`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
