
'use client';

import React, { useState, useMemo } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Send, MessageSquare, Users, Briefcase, Home } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { MessagesHistory } from '@/components/admin/messages/messages-history';
import { ComposeMessageDialog } from '@/components/admin/messages/compose-message-dialog';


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


export default function MessagesPage() {
  const { isLoading, stats, departments, homeChurches } = useAdmin();
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const { toast } = useToast();
  
  const statItems = [
    {
        key: 'totalMembers',
        label: 'Total Members',
        icon: Users,
        gradient: 'from-blue-500 to-cyan-500',
        value: stats.totalMembers,
    },
    {
        key: 'departments',
        label: 'Departments',
        icon: Briefcase,
        gradient: 'from-purple-500 to-violet-500',
        value: departments.length,
    },
    {
        key: 'homeChurches',
        label: 'Home Churches',
        icon: Home,
        gradient: 'from-amber-500 to-orange-500',
        value: homeChurches.length,
    }
  ];

  return (
    <div className="space-y-8">
       <ComposeMessageDialog isOpen={isComposeOpen} onOpenChange={setIsComposeOpen} />

       <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Bulk Messages</h1>
          <p className="text-muted-foreground mt-2">
            Send SMS notifications to members, departments, or specific individuals.
          </p>
        </div>
         <Button onClick={() => setIsComposeOpen(true)}>
            <MessageSquare className="mr-2 h-4 w-4" />
            Compose Message
        </Button>
      </div>

       <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statItems.map(item => (
            <StatCard 
                key={item.key}
                title={item.label}
                value={item.value}
                icon={item.icon}
                gradient={item.gradient}
                isLoading={isLoading}
            />
        ))}
      </section>

      <MessagesHistory />
    </div>
  );
}
