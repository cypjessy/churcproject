
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { HomeChurchesTable } from '@/components/admin/home-churches/home-churches-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Home, Users, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFirestore } from '@/firebase';
import { doc, deleteDoc, collection, query, orderBy, limit, startAfter, getDocs, DocumentData } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { HomeChurch } from '@/contexts/admin-context';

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

export default function HomeChurchesPage() {
  const { 
    stats, 
    isLoading: isStatsLoading,
    setAddHomeChurchSheetOpen,
    setEditHomeChurchSheetOpen,
    setSelectedHomeChurch,
  } = useAdmin();
  
  const firestore = useFirestore();
  const { toast } = useToast();
  const [homeChurches, setHomeChurches] = useState<DocumentData[]>([]);
  const [lastDoc, setLastDoc] = useState<DocumentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);

  const fetchHomeChurches = useCallback(async (isInitial = false) => {
    if (!firestore) return;
    setIsLoading(true);
    try {
      let q = query(collection(firestore, 'homeChurches'), orderBy('groupName'));
      const queryWithPagination = lastDoc && !isInitial
        ? query(q, startAfter(lastDoc), limit(PAGE_SIZE))
        : query(q, limit(PAGE_SIZE));

      const snapshot = await getDocs(queryWithPagination);
      const newChurches = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      setHomeChurches(prev => isInitial ? newChurches : [...prev, ...newChurches]);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(newChurches.length === PAGE_SIZE);
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [firestore, lastDoc, toast]);

  useEffect(() => {
    fetchHomeChurches(true);
  }, [firestore]);


  const handleEdit = (church: HomeChurch) => {
    setSelectedHomeChurch(church);
    setEditHomeChurchSheetOpen(true);
  };

  const handleDelete = async (churchId: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, "homeChurches", churchId));
      toast({ title: "Home Church Deleted", description: "The group has been removed." });
      fetchHomeChurches(true); // Refetch from start
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };
  
  const statItems = [
    {
      key: 'homeChurches',
      label: 'Total Groups',
      icon: Home,
      gradient: 'from-fuchsia-500 to-purple-600'
    },
    {
      key: 'totalHomeChurchMembers',
      label: 'Total Members',
      icon: Users,
      gradient: 'from-teal-500 to-cyan-500'
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Home Churches
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage and view all registered home church groups.
          </p>
        </div>
        <Button onClick={() => setAddHomeChurchSheetOpen(true)} className="transition-transform hover:scale-105 bg-gradient-to-r from-primary to-primary/80 shadow-lg hover:shadow-primary/40">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Group
        </Button>
      </div>
      
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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

      {isLoading && homeChurches.length === 0 ? (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : (
        <HomeChurchesTable data={homeChurches as HomeChurch[]} onEdit={handleEdit} onDelete={handleDelete} />
      )}
       {hasMore && !isLoading && (
        <div className="text-center mt-6">
          <Button onClick={() => fetchHomeChurches()} variant="outline">
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}
