
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { formatDistanceToNow } from 'date-fns';
import { UserPlus, CalendarPlus, Home } from 'lucide-react';
import { Timestamp, collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { getYoutubeStats } from '@/ai/flows/youtube-stats-flow';
import { useFirestore } from '@/firebase';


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
  const firestore = useFirestore();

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

  const fetchData = useCallback(async () => {
    setError(null);
    
    if (adminError) {
      setError(adminError);
      setIsLoading(false);
      return;
    }
    
    if (!isAdminLoading && members) {
      
      const lastSixMonths = Array.from({ length: 6 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return d.toLocaleString('default', { month: 'short' });
      }).reverse();
      
      const attendanceData = lastSixMonths.map(month => ({
        name: month,
        physical: 0,
        online: 0,
      }));


       const predictiveInsights = [
          { id: 1, text: `Member registration is currently trending upwards. Consider a new member assimilation event.`, type: 'positive' },
          { id: 2, text: `${stats.pendingAppointments} appointments are pending review. Prioritize them to ensure timely follow-up.`, type: stats.pendingAppointments > 5 ? 'negative' : 'positive' },
          { id: 3, text: `With ${stats.youth} youth members, engagement could be boosted with a targeted event.`, type: 'positive'},
      ];

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const newRegistrationsToday = (members || []).filter((member: any) => {
        const registrationDate = member.createdAt?.toDate();
        return registrationDate && registrationDate >= today;
      }).length;
      
      const budgetUtilization = 75;

       try {
        const youtubeData = await getYoutubeStats();
        
        let securityLogsData: any = { logins: [], failedLogins: 0, risks: 0 };
        if (firestore) {
          const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
          const logsRef = collection(firestore, 'logs');
          
          const successfulLoginsQuery = query(logsRef, where('timestamp', '>=', twentyFourHoursAgo), where('type', '==', 'auth'), where('action', '==', 'login'), orderBy('timestamp', 'desc'));
          const failedLoginsQuery = query(logsRef, where('timestamp', '>=', twentyFourHoursAgo), where('type', '==', 'auth'), where('action', '==', 'failed-login'));

          const [successfulSnapshot, failedSnapshot] = await Promise.all([
            getDocs(successfulLoginsQuery),
            getDocs(failedLoginsQuery)
          ]);
          
          const recentLogins = successfulSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          
          securityLogsData.logins = recentLogins;
          securityLogsData.failedLogins = failedSnapshot.size;
        }

        setData({
            stats: stats,
            liveMetrics: { 
                onlineUsers: stats.onlineAttendance,
                newRegistrations: newRegistrationsToday, 
                upcomingEvents: stats.upcomingEvents 
            },
            youtube: youtubeData,
            securityLogs: securityLogsData,
            insights: predictiveInsights,
            activity: combinedActivity,
            resources: { 
                volunteers: Math.min(50, Math.floor(stats.totalMembers * 0.1)),
                budgetUtilization: budgetUtilization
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
      } catch (e: any) {
        console.error("Failed to fetch dashboard data:", e);
        setError(e);
        // Set youtube data to a placeholder/error state if needed
        setData((prevData: any) => ({
            ...prevData,
            youtube: {
                liveViewers: 'N/A',
                streamDuration: 'N/A',
                totalViews: 'N/A',
                subscribers: 'N/A',
                likes: 'N/A',
            }
        }));
      } finally {
        setIsLoading(false);
      }
    }
  }, [isAdminLoading, adminError, stats, members, combinedActivity, appointments, visits, events, homeChurches, firestore]);

  useEffect(() => {
    setIsLoading(true);
    const timeoutId = setTimeout(fetchData, 500);
    return () => clearTimeout(timeoutId);
  }, [fetchData]);

  const refetch = useCallback(() => {
    setIsLoading(true);
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch };
}
