
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Users, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const statConfigs = {
  avgAttendance: {
    label: 'Avg. Weekly Attendance',
    icon: Users,
    gradient: 'from-blue-500 to-cyan-500',
  },
  memberGrowthRate: {
    label: 'Member Growth Rate',
    icon: BarChart,
    gradient: 'from-green-500 to-emerald-500',
    suffix: '%',
  },
  engagementScore: {
    label: 'Engagement Score',
    icon: Zap,
    gradient: 'from-yellow-500 to-orange-500',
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
            <Card className="bg-card border-border hover:bg-muted/50 transition-colors duration-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{config.label}</CardTitle>
                 <div className={`p-2 rounded-lg bg-gradient-to-br ${config.gradient}`}>
                    <Icon className="h-5 w-5 text-white" />
                 </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl sm:text-3xl font-bold text-foreground mt-1">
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
