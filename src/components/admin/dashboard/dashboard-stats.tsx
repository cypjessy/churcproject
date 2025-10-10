
'use client';

import React from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, 
  Calendar, 
  Home, 
  UserPlus, 
  TrendingUp,
  Eye,
  CheckCircle,
  Clock,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

const statConfigs = {
  totalMembers: { 
    label: 'Total Members', 
    icon: Users, 
    color: 'text-blue-400',
  },
  physicalAttendance: { 
    label: 'Physical Members', 
    icon: Eye, 
    color: 'text-purple-400',
  },
  onlineAttendance: {
    label: 'Online Members', 
    icon: TrendingUp, 
    color: 'text-cyan-400',
  },
  totalFamilies: {
    label: 'Total Families',
    icon: Home,
    color: 'text-teal-400',
  },
  pendingAppointments: { 
    label: 'Pending Appointments', 
    icon: Clock, 
    color: 'text-amber-400',
  },
  unreadVisits: { 
    label: 'Unread Visits', 
    icon: UserPlus, 
    color: 'text-green-400',
  },
};

export function DashboardStats() {
  const { stats, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {displayStats.map((statKey, index) => {
        const config = statConfigs[statKey as keyof typeof statConfigs];
        if (!config) return null;
        const Icon = config.icon;
        const value = stats[statKey as keyof typeof stats];
        
        return (
          <motion.div
            key={statKey}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
          >
            <Card 
              className="bg-slate-900/50 border-slate-700/50 hover:bg-slate-800/60 transition-colors duration-200"
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-400">
                    {config.label}
                  </p>
                  <Icon className={`h-5 w-5 ${config.color}`} />
                </div>
                <p className="text-3xl font-bold text-white mt-2">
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
