
'use client';

import React, { useMemo, useState } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { HeartHandshake, CheckCircle2, MessageSquare, Phone, User, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { NewConvert } from '@/contexts/admin-context';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { formatDetailedDate } from '@/lib/date-utils';

const CONVERTS_PER_PAGE = 9;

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

const ConvertCard = ({ convert, onMarkContacted }: { convert: NewConvert, onMarkContacted: (id: string) => void }) => {
    const decisionDate = convert.decisionDate?.toDate ? format(convert.decisionDate.toDate(), 'PPP') : 'N/A';
    
    const details = [
        { icon: Phone, label: "Phone", value: convert.phone },
        { icon: Calendar, label: "Decision Date", value: decisionDate },
        { icon: MessageSquare, label: "Service", value: convert.serviceAttended },
        { icon: Calendar, label: "Submitted", value: formatDetailedDate(convert.createdAt) },
    ];

    return (
        <Card className="bg-card border-border transition-shadow hover:shadow-md">
            <CardHeader className="flex-row items-start justify-between pb-4">
                 <div className="flex items-center gap-3">
                    <div className="p-3 bg-accent rounded-full">
                        <User className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="font-bold text-lg text-foreground">{convert.name}</p>
                        <Badge variant={convert.isContacted ? "default" : "secondary"} className="capitalize mt-1">
                            {convert.isContacted ? 'Contacted' : 'New'}
                        </Badge>
                    </div>
                </div>
                {!convert.isContacted && (
                    <Button size="sm" onClick={() => onMarkContacted(convert.id)}>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Mark as Contacted
                    </Button>
                )}
            </CardHeader>
            <CardContent>
                <div className="space-y-3 pt-3 border-t border-border">
                    {details.map(detail => (
                        <div key={detail.label} className="flex items-center text-sm">
                            <detail.icon className="h-4 w-4 mr-3 text-muted-foreground" />
                            <span className="w-32 text-muted-foreground">{detail.label}</span>
                            <span className="text-foreground">{detail.value}</span>
                        </div>
                    ))}
                    {convert.notes && (
                         <div className="flex items-start text-sm pt-2">
                            <MessageSquare className="h-4 w-4 mr-3 mt-0.5 text-muted-foreground flex-shrink-0" />
                            <span className="w-32 text-muted-foreground">Notes</span>
                            <p className="text-foreground italic">"{convert.notes}"</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}

export default function NewConvertsPage() {
  const { newConverts, isLoading } = useAdmin();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);

  const handleMarkContacted = async (id: string) => {
    if (!firestore) return;
    try {
      await updateDoc(doc(firestore, "newConverts", id), { isContacted: true });
      toast({ title: "Updated", description: "Member marked as contacted." });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const sortedConverts = useMemo(() => {
    return [...newConverts].sort((a, b) => {
      if (a.isContacted && !b.isContacted) return 1;
      if (!a.isContacted && b.isContacted) return -1;
      return b.createdAt.toMillis() - a.createdAt.toMillis();
    });
  }, [newConverts]);
  
  const paginatedConverts = useMemo(() => {
    const startIndex = (currentPage - 1) * CONVERTS_PER_PAGE;
    return sortedConverts.slice(startIndex, startIndex + CONVERTS_PER_PAGE);
  }, [sortedConverts, currentPage]);

  const totalPages = Math.ceil(sortedConverts.length / CONVERTS_PER_PAGE);

  const stats = useMemo(() => ({
    total: newConverts.length,
    uncontacted: newConverts.filter(c => !c.isContacted).length,
  }), [newConverts]);
  
  const renderPagination = () => (
    <CardFooter className="flex items-center justify-between border-t border-border pt-4">
        <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
            >
                <ChevronLeft className="h-4 w-4" />
                Previous
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
            >
                Next
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    </CardFooter>
  );


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          New Converts
        </h1>
        <p className="text-muted-foreground mt-2">
          Follow up with individuals who have recently made decisions for Christ.
        </p>
      </div>
      
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
            title="Total Decisions"
            value={stats.total}
            icon={HeartHandshake}
            gradient="from-green-500 to-emerald-500"
            isLoading={isLoading}
        />
        <StatCard 
            title="Awaiting Follow-up"
            value={stats.uncontacted}
            icon={MessageSquare}
            gradient="from-amber-500 to-yellow-500"
            isLoading={isLoading}
        />
      </section>

      <Card>
        <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {isLoading && paginatedConverts.length === 0 ? (
                    [...Array(3)].map((_, i) => <Skeleton key={i} className="h-64" />)
                ) : paginatedConverts.length > 0 ? (
                    paginatedConverts.map(convert => (
                        <ConvertCard key={convert.id} convert={convert} onMarkContacted={handleMarkContacted} />
                    ))
                ) : (
                    <div className="col-span-full">
                        <div className="text-center py-10 text-muted-foreground flex flex-col items-center gap-4">
                            <HeartHandshake className="h-12 w-12" />
                            <p>No new convert submissions yet.</p>
                        </div>
                    </div>
                )}
            </div>
        </CardContent>
         {totalPages > 1 && renderPagination()}
      </Card>
    </div>
  );
}
