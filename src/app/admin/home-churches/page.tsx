'use client';

import React from 'react';
import { HomeChurchesTable } from '@/components/admin/home-churches/home-churches-table';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Home, Users, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFirestore } from '@/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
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
      <Card className="bg-white/10 backdrop-blur-lg border border-white/20 hover:shadow-lg transition-all duration-200 hover:scale-105">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-300 dark:text-slate-400">
                {title}
              </p>
              <p className="text-2xl font-bold text-white dark:text-white mt-1">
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

export default function HomeChurchesPage() {
  const { 
    homeChurches, 
    stats, 
    isLoading,
    setAddHomeChurchSheetOpen,
    setEditHomeChurchSheetOpen,
    setSelectedHomeChurch,
  } = useAdmin();
  
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleEdit = (church: HomeChurch) => {
    setSelectedHomeChurch(church);
    setEditHomeChurchSheetOpen(true);
  };

  const handleDelete = async (churchId: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, "homeChurches", churchId));
      toast({ title: "Home Church Deleted", description: "The group has been removed." });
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
          <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            Home Churches
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Manage and view all registered home church groups.
          </p>
        </div>
        <Button onClick={() => setAddHomeChurchSheetOpen(true)} className="transition-transform hover:scale-105">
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
                isLoading={isLoading}
            />
        ))}
      </section>

      {isLoading && !homeChurches.length ? (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : (
        <HomeChurchesTable data={homeChurches} onEdit={handleEdit} onDelete={handleDelete} />
      )}
    </div>
  );
}
