
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Youtube, Eye, Heart, Users, Clock, Video } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

interface YouTubeStatsProps {
  data: {
    liveViewers: number;
    streamDuration: string;
    totalViews: string;
    subscribers: string;
    likes: string;
    totalVideos: string;
  } | null;
  isLoading: boolean;
}

const StatItem = ({ icon: Icon, label, value, color, delay }: { icon: React.ElementType, label: string, value: string | number, color: string, delay: number }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: delay }}
        className="flex items-center gap-3 p-3 bg-slate-800/60 rounded-lg border border-slate-700/50"
    >
        <div className={`p-2 rounded-md ${color} bg-opacity-10`}>
            <Icon className="h-5 w-5" />
        </div>
        <div>
            <p className="text-sm text-slate-400">{label}</p>
            <p className="text-lg font-bold text-white">{value}</p>
        </div>
    </motion.div>
);


export function YouTubeStats({ data, isLoading }: YouTubeStatsProps) {

  if (isLoading || !data) {
    return (
        <Card className="h-full bg-slate-900/50 border-slate-700/50">
            <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-16 w-full" />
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
    <Card className="bg-slate-900/50 border-slate-700/50 h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/10 rounded-lg border border-red-500/20">
                <Youtube className="h-6 w-6 text-red-500" />
            </div>
            <div>
                <CardTitle className="text-white">YouTube Live</CardTitle>
                <CardDescription className="text-slate-400">Real-time stream performance</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col flex-grow justify-between">
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-center p-4 mb-4 rounded-lg bg-gradient-to-br from-red-500/20 to-slate-800/20 border border-red-500/30"
        >
            <div className="flex items-center justify-center gap-2">
                <div className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </div>
                <p className="text-sm font-medium text-red-400">LIVE</p>
            </div>
            <p className="text-5xl font-extrabold text-white mt-1">{data.liveViewers}</p>
            <p className="text-slate-400">Live Viewers</p>
        </motion.div>
        
        <div className="grid grid-cols-2 gap-4">
            <StatItem icon={Clock} label="Duration" value={data.streamDuration} color="text-slate-400" delay={0.3} />
            <StatItem icon={Users} label="Subscribers" value={data.subscribers} color="text-blue-400" delay={0.4} />
            <StatItem icon={Heart} label="Likes" value={data.likes} color="text-pink-400" delay={0.5} />
            <StatItem icon={Eye} label="Total Views" value={data.totalViews} color="text-green-400" delay={0.6} />
            <StatItem icon={Video} label="Total Videos" value={data.totalVideos} color="text-orange-400" delay={0.7} />
        </div>
      </CardContent>
    </Card>
  );
}
