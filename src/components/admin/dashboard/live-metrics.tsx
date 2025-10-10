
'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Wifi, UserPlus, DollarSign } from 'lucide-react';

export function LiveMetrics({ data }: { data: any }) {
    const metrics = [
        { 
            label: 'Online Users', 
            value: data?.onlineUsers ?? 'N/A', 
            icon: Wifi,
            color: 'text-cyan-400'
        },
        { 
            label: 'New Today', 
            value: data?.newRegistrations ?? 'N/A', 
            icon: UserPlus,
            color: 'text-green-400'
        },
        { 
            label: 'Giving Today', 
            value: data?.donationsToday ? `Ksh ${data.donationsToday.toLocaleString()}` : 'N/A', 
            icon: DollarSign,
            color: 'text-yellow-400'
        }
    ];

  return (
    <Card className="mt-4 bg-slate-900/50 border-slate-700/50">
      <CardContent className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {metrics.map((metric, index) => (
                <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="flex items-center gap-4 p-3 rounded-lg"
                >
                    <div className="p-3 bg-slate-800/60 rounded-full">
                        <metric.icon className={`h-6 w-6 ${metric.color}`} />
                    </div>
                    <div>
                        <div className="text-sm text-slate-400">{metric.label}</div>
                        <div className="text-2xl font-bold text-white">{metric.value}</div>
                    </div>
                </motion.div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
