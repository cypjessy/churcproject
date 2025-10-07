
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp, where, getDocs, writeBatch } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Users, Phone, Calendar, Clock, PersonStanding } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import { useState, useMemo, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';

interface Visit {
  id: string;
  name: string;
  phone: string;
  visitDate: string;
  visitorCount: number;
  createdAt: Timestamp;
  read: boolean;
}

const ITEMS_PER_PAGE = 5;

export default function VisitsPage() {
  const firestore = useFirestore();
  const [currentPage, setCurrentPage] = useState(1);

  const visitsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'visits'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: visits, isLoading, error } = useCollection<Visit>(visitsQuery);
  
  // Mark all unread visits as read
  useEffect(() => {
    const markVisitsAsRead = async () => {
      if (!firestore) return;
      
      const unreadQuery = query(collection(firestore, 'visits'), where('read', '==', false));
      const unreadSnapshot = await getDocs(unreadQuery);

      if (unreadSnapshot.empty) return;

      const batch = writeBatch(firestore);
      unreadSnapshot.docs.forEach(doc => {
        batch.update(doc.ref, { read: true });
      });
      
      // We don't await this so it doesn't block the UI
      batch.commit().catch(console.error);
    };

    markVisitsAsRead();
  }, [firestore]);


  const paginatedVisits = useMemo(() => {
    if (!visits) return [];
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return visits.slice(startIndex, endIndex);
  }, [visits, currentPage]);

  const totalPages = Math.ceil((visits?.length || 0) / ITEMS_PER_PAGE);

  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl flex flex-col h-[calc(100vh-10rem)]";

  return (
    <Card className={cardClassName}>
      <CardHeader className="flex-shrink-0">
        <CardTitle>Planned Visits</CardTitle>
        <CardDescription>Review information from users who have planned a visit.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow overflow-hidden flex flex-col">
        <ScrollArea className="flex-grow pr-4 -mr-4">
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

          {paginatedVisits && paginatedVisits.length === 0 && !isLoading && (
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
              <PersonStanding className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-white">No Visits Found</h3>
              <p className="mt-1 text-sm text-gray-400">When users plan a visit from the home page, their information will appear here.</p>
            </div>
          )}
          
          <div className="space-y-6">
            {paginatedVisits && paginatedVisits.map((visit) => (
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
        </ScrollArea>
        {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 flex-shrink-0 pt-4 border-t border-white/10">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
