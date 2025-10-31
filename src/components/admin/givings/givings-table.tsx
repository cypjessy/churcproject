
'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronDown, User, Wallet } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import type { Giving } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface GivingsTableProps {
  data: Giving[];
  isLoading: boolean;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(amount);
};

const GivingHistoryCard = ({ memberName, summary, givings, isOpen }: { memberName: string; summary: { total: number; count: number; }; givings: Giving[]; isOpen: boolean; }) => {
    return (
        <Card className="mb-4 bg-card border-border overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-xl">
             <CollapsibleTrigger asChild>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 cursor-pointer gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-accent rounded-full">
                            <User className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                            <h4 className="font-bold text-foreground text-lg">{memberName}</h4>
                            <p className="text-sm text-muted-foreground">{summary.count} contributions</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between">
                        <div className="text-left sm:text-right">
                           <p className="text-sm text-muted-foreground">Total Given</p>
                           <p className="font-bold text-lg text-primary">{formatCurrency(summary.total)}</p>
                        </div>
                         <Button variant="ghost" size="icon" className="transition-transform duration-200" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}}>
                            <ChevronDown className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
                <div className="border-t border-border bg-background/50 p-4">
                    <h4 className="font-medium text-foreground mb-3 text-md">Contribution History</h4>
                     <div className="space-y-2">
                        {givings.map((giving) => (
                             <div key={giving.id} className="grid grid-cols-2 sm:grid-cols-3 gap-4 items-center p-3 rounded-lg hover:bg-accent">
                                <div>
                                    <p className="font-semibold text-foreground">{formatCurrency(giving.amount)}</p>
                                </div>
                                <div>
                                    <Badge variant="secondary">{giving.givingType}</Badge>
                                </div>
                                <div className="text-right col-span-2 sm:col-span-1">
                                    <p className="text-sm text-muted-foreground">{format(giving.date.toDate(), 'PPP')}</p>
                                </div>
                             </div>
                        ))}
                    </div>
                </div>
            </CollapsibleContent>
        </Card>
    )
};


export function GivingsTable({ data, isLoading }: GivingsTableProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  const handleToggle = (memberName: string) => {
    setOpenId(prevId => (prevId === memberName ? null : memberName));
  };

  const groupedGivings = useMemo(() => {
    if (isLoading || !data) return {};
    return data.reduce((acc, giving) => {
        const memberName = giving.memberName;
        if (!acc[memberName]) {
            acc[memberName] = {
                total: 0,
                count: 0,
                givings: []
            };
        }
        acc[memberName].total += giving.amount;
        acc[memberName].count += 1;
        acc[memberName].givings.push(giving);
        // Sort givings per member by date descending
        acc[memberName].givings.sort((a, b) => b.date.toMillis() - a.date.toMillis());

        return acc;
    }, {} as Record<string, { total: number; count: number; givings: Giving[] }>);
  }, [data, isLoading]);

  const sortedMemberNames = useMemo(() => {
      return Object.keys(groupedGivings).sort((a, b) => groupedGivings[b].total - groupedGivings[a].total);
  }, [groupedGivings]);


  return (
    <Card>
      <CardHeader>
        <CardTitle>Giving Records</CardTitle>
        <CardDescription>A log of all recorded member contributions, grouped by member.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : sortedMemberNames.length > 0 ? (
          <div className="space-y-2">
            {sortedMemberNames.map(memberName => (
               <Collapsible key={memberName} open={openId === memberName} onOpenChange={() => handleToggle(memberName)}>
                    <GivingHistoryCard
                        memberName={memberName}
                        summary={groupedGivings[memberName]}
                        givings={groupedGivings[memberName].givings}
                        isOpen={openId === memberName}
                    />
                </Collapsible>
            ))}
          </div>
        ) : (
          <div className="text-muted-foreground text-center py-10 flex flex-col items-center gap-4">
            <Wallet className="h-12 w-12" />
            <p>No giving records found.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

