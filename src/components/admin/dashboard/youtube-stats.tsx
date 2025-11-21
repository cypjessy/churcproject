
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Youtube, Eye, Heart, Users, Video } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

interface YouTubeStatsProps {
  data: {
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
        className="flex items-center gap-3 p-3 bg-accent rounded-lg"
    >
        <div className={`p-2 rounded-md ${color} bg-opacity-10`}>
            <Icon className="h-5 w-5" />
        </div>
        <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-lg font-bold text-foreground">{value}</p>
        </div>
    </motion.div>
);


export function YouTubeStats({ data, isLoading }: YouTubeStatsProps) {

  if (isLoading || !data) {
    return (
        <Card className="h-full bg-card border-border">
            <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent className="space-y-4">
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
    <Card className="bg-card border-border h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/10 rounded-lg border border-red-500/20">
                <Youtube className="h-6 w-6 text-red-500" />
            </div>
            <div>
                <CardTitle>YouTube Stats</CardTitle>
                <CardDescription>Overall channel performance</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col flex-grow justify-center">
        <div className="grid grid-cols-2 gap-4">
            <StatItem icon={Users} label="Subscribers" value={data.subscribers} color="text-blue-400" delay={0.2} />
            <StatItem icon={Eye} label="Total Views" value={data.totalViews} color="text-green-400" delay={0.3} />
            <StatItem icon={Video} label="Total Videos" value={data.totalVideos} color="text-orange-400" delay={0.4} />
            <StatItem icon={Heart} label="Latest Likes" value={data.likes} color="text-pink-400" delay={0.5} />
        </div>
      </CardContent>
    </Card>
  );
}
