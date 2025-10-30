'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, 
  Eye,
  TrendingUp,
  Home, 
  Clock,
  UserPlus
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

const statConfigs = {
  totalMembers: { 
    label: 'Total Members', 
    icon: Users, 
    gradient: 'from-blue-500 to-cyan-500'
  },
  physicalAttendance: { 
    label: 'Physical Members', 
    icon: Eye, 
    gradient: 'from-purple-500 to-violet-500'
  },
  onlineAttendance: {
    label: 'Online Members', 
    icon: TrendingUp, 
    gradient: 'from-fuchsia-500 to-pink-500'
  },
  totalFamilies: {
    label: 'Total Families',
    icon: Home,
    gradient: 'from-teal-500 to-emerald-500'
  },
  pendingAppointments: { 
    label: 'Pending Appointments', 
    icon: Clock, 
    gradient: 'from-amber-500 to-yellow-500'
  },
  unreadVisits: { 
    label: 'Unread Visits', 
    icon: UserPlus, 
    gradient: 'from-green-500 to-lime-500'
  },
};

export function DashboardStats({ data }: { data: any }) {
  if (!data) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full bg-slate-800" />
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
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      {displayStats.map((statKey, index) => {
        const config = statConfigs[statKey as keyof typeof statConfigs];
        if (!config) return null;
        const Icon = config.icon;
        const value = data[statKey as keyof typeof data] ?? 0;
        
        return (
          <motion.div
            key={statKey}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
          >
            <Card 
              className="bg-card border-border transition-all duration-300 hover:scale-105 hover:shadow-lg"
            >
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                    {config.label}
                  </p>
                   <div className={`p-2 rounded-lg bg-gradient-to-br ${config.gradient}`}>
                      <Icon className="h-5 w-5 text-white" />
                   </div>
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-foreground mt-2">
                  {value}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
