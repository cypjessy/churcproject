
'use client';

import React, { useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { useAdmin } from '@/contexts/admin-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Crown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface LeaderHighlightProps {
  departmentId: string;
}

export function LeaderHighlight({ departmentId }: LeaderHighlightProps) {
  const { departmentLeaders, isLoading } = useAdmin();

  const leader = useMemo(() => {
    return departmentLeaders.find(l => l.department === departmentId);
  }, [departmentLeaders, departmentId]);

  if (isLoading) {
    return (
        <Card className="bg-gradient-to-r from-primary/10 to-background">
            <CardContent className="p-4">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-16 w-16 rounded-full" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                </div>
            </CardContent>
        </Card>
    )
  }

  if (!leader) {
    return null; // Or render a placeholder if no leader is assigned
  }

  const leaderName = leader.name || leader.email;
  const leaderInitial = leaderName?.[0].toUpperCase() ?? 'L';

  return (
    <Card className="bg-gradient-to-r from-primary/10 to-background border-primary/20">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-primary/50">
            <AvatarImage src={`https://api.dicebear.com/8.x/initials/svg?seed=${leaderName}`} alt={leaderName} />
            <AvatarFallback>{leaderInitial}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-yellow-400" />
                <h3 className="text-xl font-bold text-foreground">Department Leader</h3>
            </div>
            <p className="text-lg text-muted-foreground">{leaderName}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
