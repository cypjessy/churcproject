
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { formatDistanceToNow } from 'date-fns';
import { UserPlus, CalendarPlus, Home } from 'lucide-react';
import { Timestamp } from 'firebase/firestore';


// This is a placeholder hook. In a real app, this would fetch data from an API.
export function useDashboardData() {
  const {
    stats,
    members,
    events,
    homeChurches,
    isLoading: isAdminLoading,
    error: adminError,
  } = useAdmin();
  
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  const combinedActivity = useMemo(() => {
    if (isAdminLoading) return null;

    const memberActivities = (members || []).map((item: any) => ({
      id: item.id,
      type: 'member' as const,
      description: `${item.name} registered as a new member.`,
      time: item.createdAt ? formatDistanceToNow(item.createdAt.toDate(), { addSuffix: true }) : 'unknown',
      timestamp: item.createdAt as Timestamp,
      icon: UserPlus,
    }));

    const eventActivities = (events || []).map((item: any) => ({
        id: item.id,
        type: 'event' as const,
        description: `New event created: "${item.title}".`,
        time: item.createdAt ? formatDistanceToNow(item.createdAt.toDate(), { addSuffix: true }) : 'unknown',
        timestamp: item.createdAt as Timestamp,
        icon: CalendarPlus,
    }));

    const homeChurchActivities = (homeChurches || []).map((item: any) => ({
        id: item.id,
        type: 'homeChurch' as const,
        description: `New group registered: "${item.groupName}".`,
        time: item.createdAt ? formatDistanceToNow(item.createdAt.toDate(), { addSuffix: true }) : 'unknown',
        timestamp: item.createdAt as Timestamp,
        icon: Home,
    }));

    return [...memberActivities, ...eventActivities, ...homeChurchActivities]
      .filter(item => item.timestamp)
      .sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis())
      .slice(0, 20);
  }, [members, events, homeChurches, isAdminLoading]);

  const fetchData = useCallback(() => {
    setIsLoading(true);
    setError(null);
    // Simulate data fetching and transformation
    setTimeout(() => {
      if (adminError) {
        setError(adminError);
        setIsLoading(false);
        return;
      }
      
      if (!isAdminLoading) {
        // Create a mock data structure based on the admin context
        const growthData = (members || []).reduce((acc, member: any) => {
            if (member.createdAt?.toDate) {
                const month = member.createdAt.toDate().toLocaleString('default', { month: 'short' });
                acc[month] = (acc[month] || 0) + 1;
            }
            return acc;
        }, {} as Record<string, number>);

        const formattedGrowthData = Object.entries(growthData).map(([name, total]) => ({ name, total }));

        setData({
          stats: stats,
          liveMetrics: { onlineUsers: Math.floor(Math.random() * 10) + 5, newRegistrations: stats.totalMembers - (data?.stats?.totalMembers || stats.totalMembers), donationsToday: Math.floor(Math.random() * 5000) },
          growth: formattedGrowthData,
          insights: [
            { id: 1, text: "Youth attendance has grown 15% this month.", type: "positive" },
            { id: 2, text: "Online giving is trending down. Consider a campaign.", type: "negative" }
          ],
          activity: combinedActivity,
          resources: { volunteers: 12, budgetUtilization: 75 },
          quickActions: {}
        });
        setIsLoading(false);
      }
    }, 500); // Simulate network delay
  }, [isAdminLoading, adminError, stats, members, combinedActivity, data?.stats?.totalMembers]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch };
}
