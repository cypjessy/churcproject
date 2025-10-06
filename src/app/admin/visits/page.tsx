
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Users, Phone, Calendar, Clock, PersonStanding } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';

interface Visit {
  id: string;
  name: string;
  phone: string;
  visitDate: string;
  visitorCount: number;
  createdAt: Timestamp;
}

export default function VisitsPage() {
  const firestore = useFirestore();

  const visitsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'visits'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: visits, isLoading, error } = useCollection<Visit>(visitsQuery);
  
  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl";

  return (
    <Card className={cardClassName}>
      <CardHeader>
        <CardTitle>Planned Visits</CardTitle>
        <CardDescription>Review information from users who have planned a visit.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        {visits && visits.length === 0 && !isLoading && (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <PersonStanding className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-white">No Visits Found</h3>
            <p className="mt-1 text-sm text-gray-400">When users plan a visit from the home page, their information will appear here.</p>
          </div>
        )}
        
        <div className="space-y-6">
          {visits && visits.map((visit) => (
            <div key={visit.id} className="border border-white/10 rounded-xl p-4 space-y-3 bg-black/20">
                <p className="text-lg font-semibold text-white flex items-center">
                    <PersonStanding className="h-5 w-5 mr-2 text-primary" /> 
                    {visit.name}
                </p>
                <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <p className="flex items-center"><Phone className="h-4 w-4 mr-2 text-primary/80" /> {visit.phone}</p>
                    <p className="flex items-center"><Users className="h-4 w-4 mr-2 text-primary/80" /> Party of: {visit.visitorCount}</p>
                    <p className="flex items-center sm:col-span-2"><Calendar className="h-4 w-4 mr-2 text-primary/80" /> Intended Visit Date: {visit.visitDate}</p>
                </div>
                 <p className="text-xs text-muted-foreground pt-2 border-t border-white/10 flex items-center">
                    <Clock className="mr-1.5 h-3 w-3" /> Submitted on: {formatDetailedDate(visit.createdAt)}
                 </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
