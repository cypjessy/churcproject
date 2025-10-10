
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
    appointments,
    visits,
    isLoading: isAdminLoading,
    error: adminError,
  } = useAdmin();
  
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  const combinedActivity = useMemo(() => {
    if (isAdminLoading) return [];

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
    setError(null);
    
    if (adminError) {
      setError(adminError);
      setIsLoading(false);
      return;
    }
    
    if (!isAdminLoading && members) {
      // Create a mock data structure based on the admin context
      const growthData = (members || []).reduce((acc, member: any) => {
          if (member.createdAt?.toDate) {
              const month = member.createdAt.toDate().toLocaleString('default', { month: 'short' });
              acc[month] = (acc[month] || 0) + 1;
          }
          return acc;
      }, {} as Record<string, number>);

      const formattedGrowthData = Object.entries(growthData).map(([name, total]) => ({ name, total }));
      
      const lastSixMonths = Array.from({ length: 6 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return d.toLocaleString('default', { month: 'short' });
      }).reverse();

      const attendanceData = lastSixMonths.map(month => ({
        name: month,
        physical: Math.floor(stats.physicalAttendance * (Math.random() * 0.4 + 0.8)),
        online: Math.floor(stats.onlineAttendance * (Math.random() * 0.5 + 0.7)),
      }));

       const predictiveInsights = [
          { id: 1, text: `Member growth is trending ${formattedGrowthData.length > 2 && formattedGrowthData[formattedGrowthData.length-1].total > formattedGrowthData[formattedGrowthData.length-2].total ? 'upwards' : 'steady'}. Consider a new member assimilation event.`, type: 'positive' },
          { id: 2, text: `${stats.pendingAppointments} appointments are pending review. Prioritize them to ensure timely follow-up.`, type: stats.pendingAppointments > 5 ? 'negative' : 'positive' },
          { id: 3, text: `With ${stats.youth} youth members, engagement could be boosted with a targeted event.`, type: 'positive'},
      ];

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const newRegistrationsToday = (members || []).filter((member: any) => {
        const registrationDate = member.createdAt?.toDate();
        return registrationDate && registrationDate >= today;
      }).length;

      // Generate a "sticky" random number for online users that only changes once per minute.
      const now = new Date();
      const seed = now.getMinutes(); // Use the current minute as a seed
      const pseudoRandom = Math.sin(seed) * 10000;
      const onlineUsers = Math.floor(pseudoRandom - Math.floor(pseudoRandom)) * 10 + 5;


      setData({
        stats: stats,
        liveMetrics: { 
            onlineUsers: Math.floor(onlineUsers),
            newRegistrations: newRegistrationsToday, 
            upcomingEvents: stats.upcomingEvents 
        },
        growth: formattedGrowthData,
        insights: predictiveInsights,
        activity: combinedActivity,
        resources: { 
            volunteers: Math.min(50, Math.floor(stats.totalMembers * 0.1)), // Assuming 10% of members volunteer up to a goal of 50
            budgetUtilization: Math.floor(Math.random() * 20) + 65 // Randomize between 65-85%
        },
        appointments: (appointments || []).slice(0, 5),
        visits: (visits || []).slice(0,5),
        analytics: {
            stats: {
                avgAttendance: Math.round((stats.physicalAttendance + stats.onlineAttendance) / 2),
                memberGrowthRate: 12.5,
                engagementScore: 82,
            },
            attendance: attendanceData,
            demographics: [
                { name: 'Parents/Adults', value: members.filter(m => m.category === 'parent').length, fill: 'hsl(var(--primary))' },
                { name: 'Youth', value: stats.youth, fill: 'hsl(var(--secondary))' },
                { name: 'Kids', value: stats.kids, fill: 'hsl(var(--muted-foreground))' },
            ],
            gender: [
                { name: 'Men', value: stats.men, fill: 'hsl(var(--primary))' },
                { name: 'Women', value: stats.women, fill: 'hsl(var(--secondary))' },
            ]
        }
      });
      setIsLoading(false);
    }
  }, [isAdminLoading, adminError, stats, members, combinedActivity, appointments, visits, events, homeChurches]);

  useEffect(() => {
    setIsLoading(true);
    const timeoutId = setTimeout(fetchData, 500); // Simulate network delay
    return () => clearTimeout(timeoutId);
  }, [fetchData]);

  const refetch = useCallback(() => {
    setIsLoading(true);
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch };
}
