
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { VisitsTable } from '@/app/admin/visits/visits-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, Users, MailOpen } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { collection, query, orderBy, limit, startAfter, getDocs, DocumentData } from 'firebase/firestore';
import { Button } from '@/components/ui/button';

const StatCard = ({ title, value, icon: Icon, gradient, isLoading }: { title: string, value: number, icon: React.ElementType, gradient: string, isLoading: boolean }) => {
    if (isLoading) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <Skeleton className="h-24" />
                </CardContent>
            </Card>
        )
    }

    return (
      <Card className="bg-card border-border transition-all duration-200 hover:scale-105 hover:shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {title}
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {value}
              </p>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
};

const PAGE_SIZE = 20;

export default function VisitsPage() {
  const { stats, isDataLoading: isStatsLoading } = useAdmin();
  const firestore = useFirestore();

  const [visits, setVisits] = useState<DocumentData[]>([]);
  const [lastDoc, setLastDoc] = useState<DocumentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  
  const fetchVisits = useCallback(async (isInitial = false) => {
    if (!firestore) return;

    setIsLoading(true);
    try {
      let q = query(collection(firestore, 'visits'), orderBy('createdAt', 'desc'));
      
      const queryWithPagination = lastDoc && !isInitial
        ? query(q, startAfter(lastDoc), limit(PAGE_SIZE))
        : query(q, limit(PAGE_SIZE));

      const snapshot = await getDocs(queryWithPagination);
      const newVisits = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      setVisits(prev => isInitial ? newVisits : [...prev, ...newVisits]);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(newVisits.length === PAGE_SIZE);
    } catch (error) {
      console.error("Error fetching visits: ", error);
    } finally {
      setIsLoading(false);
    }
  }, [firestore, lastDoc]);

  useEffect(() => {
    fetchVisits(true);
  }, [firestore]);


  const statItems = [
    {
        key: 'totalVisits',
        label: 'Total Visits',
        icon: Eye,
        gradient: 'from-blue-500 to-cyan-500'
    },
    {
        key: 'totalVisitors',
        label: 'Total Expected Visitors',
        icon: Users,
        gradient: 'from-purple-500 to-violet-500'
    },
    {
        key: 'unreadVisits',
        label: 'Unread Visits',
        icon: MailOpen,
        gradient: 'from-amber-500 to-orange-500'
    }
  ];

  const renderSkeleton = () => (
     <Card>
        <div className="p-6">
            <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        </div>
     </Card>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Planned Visits
        </h1>
        <p className="text-muted-foreground mt-2">
          Review and manage all planned visits from new visitors.
        </p>
      </div>
      
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {statItems.map(item => (
            <StatCard 
                key={item.key}
                title={item.label}
                value={stats[item.key as keyof typeof stats]}
                icon={item.icon}
                gradient={item.gradient}
                isLoading={isStatsLoading}
            />
        ))}
      </section>

      {isLoading && visits.length === 0 ? renderSkeleton() : <VisitsTable data={visits} />}
       {hasMore && !isLoading && (
        <div className="text-center mt-6">
          <Button onClick={() => fetchVisits()} variant="outline">
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}
