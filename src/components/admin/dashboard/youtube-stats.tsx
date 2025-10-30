
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Youtube, Eye, Heart, Users, Clock } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

interface YouTubeStatsProps {
  data: {
    liveViewers: number;
    streamDuration: string;
    totalViews: string;
    subscribers: string;
    likes: string;
  } | null;
  isLoading: boolean;
}

const StatItem = ({ icon: Icon, label, value, color }: { icon: React.ElementType, label: string, value: string | number, color: string }) => (
    <div className="flex items-center gap-3">
        <div className={`p-2 bg-slate-800/60 rounded-lg ${color}`}>
            <Icon className="h-5 w-5" />
        </div>
        <div>
            <p className="text-sm text-slate-400">{label}</p>
            <p className="text-lg font-bold text-white">{value}</p>
        </div>
    </div>
);


export function YouTubeStats({ data, isLoading }: YouTubeStatsProps) {

  if (isLoading || !data) {
    return (
        <Card className="bg-slate-900/50 border-slate-700/50">
            <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                </div>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card className="bg-slate-900/50 border-slate-700/50 h-full">
      <CardHeader>
        <div className="flex items-center gap-3">
            <Youtube className="h-7 w-7 text-red-500" />
            <div>
                <CardTitle className="text-white">YouTube Live Stats</CardTitle>
                <CardDescription className="text-slate-400">Real-time stream performance.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <motion.div 
            className="grid grid-cols-2 gap-x-4 gap-y-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, staggerChildren: 0.1 }}
        >
            <motion.div variants={{hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0 }}}>
                <StatItem icon={Eye} label="Live Viewers" value={data.liveViewers} color="text-red-400" />
            </motion.div>
            <motion.div variants={{hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0 }}}>
                <StatItem icon={Clock} label="Duration" value={data.streamDuration} color="text-slate-400" />
            </motion.div>
            <motion.div variants={{hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0 }}}>
                <StatItem icon={Users} label="Subscribers" value={data.subscribers} color="text-blue-400" />
            </motion.div>
            <motion.div variants={{hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0 }}}>
                <StatItem icon={Heart} label="Likes" value={data.likes} color="text-pink-400" />
            </motion.div>
        </motion.div>
      </CardContent>
    </Card>
  );
}
