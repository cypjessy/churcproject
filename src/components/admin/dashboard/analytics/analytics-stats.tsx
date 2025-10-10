
'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart, Users, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const statConfigs = {
  avgAttendance: {
    label: 'Avg. Weekly Attendance',
    icon: Users,
    color: 'text-blue-400',
  },
  memberGrowthRate: {
    label: 'Member Growth Rate',
    icon: BarChart,
    color: 'text-green-400',
    suffix: '%',
  },
  engagementScore: {
    label: 'Engagement Score',
    icon: Zap,
    color: 'text-yellow-400',
    suffix: '/100',
  },
};

export function AnalyticsStats({ data }: { data: any }) {
  const displayStats = ['avgAttendance', 'memberGrowthRate', 'engagementScore'];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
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
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card className="bg-slate-900/50 border-slate-700/50 hover:bg-slate-800/60 transition-colors duration-200">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs sm:text-sm font-medium text-slate-400">{config.label}</p>
                  <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${config.color}`} />
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-white mt-2">
                  {value}{config.suffix || ''}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
