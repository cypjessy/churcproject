
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAdmin } from '@/contexts/admin-context';

// This is a placeholder hook. In a real app, this would fetch data from an API.
export function useDashboardData() {
  const {
    stats,
    members,
    isLoading: isAdminLoading,
    error: adminError,
  } = useAdmin();
  
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<any>(null);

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
          liveMetrics: { onlineUsers: 1, newRegistrations: 0, donationsToday: 0 },
          growth: formattedGrowthData,
          insights: [
            { id: 1, text: "Youth attendance has grown 15% this month.", type: "positive" },
            { id: 2, text: "Online giving is trending down. Consider a campaign.", type: "negative" }
          ],
          activity: (members || []).slice(0, 5).map((m: any) => ({ id: m.id, description: `${m.name} just registered.`, timestamp: m.createdAt })),
          resources: { volunteers: 12, budgetUtilization: 75 },
          quickActions: {}
        });
        setIsLoading(false);
      }
    }, 500); // Simulate network delay
  }, [isAdminLoading, adminError, stats, members]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch };
}
