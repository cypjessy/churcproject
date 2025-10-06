
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, Timestamp } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Calendar, User, Phone, MessageSquare, Check, X, Clock, PersonStanding } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDetailedDate } from '@/lib/date-utils';

interface Visit {
  id: string;
  name: string;
  phone: string;
  reason: string;
  requestedDate: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: Timestamp;
}

export default function VisitsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const visitsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'appointments'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: visits, isLoading, error } = useCollection<Visit>(visitsQuery);

  const handleStatusUpdate = async (id: string, name: string, status: 'confirmed' | 'cancelled') => {
    if (!firestore) return;
    const visitRef = doc(firestore, 'appointments', id);
    try {
      updateDocumentNonBlocking(visitRef, { status });
      toast({
        title: 'Visit Updated',
        description: `Visit for ${name} has been ${status}.`,
      });
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error updating visit',
        description: e.message || 'Could not update the visit status.',
      });
    }
  };

  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl";


  return (
    <Card className={cardClassName}>
      <CardHeader>
        <CardTitle>Manage Visits</CardTitle>
        <CardDescription>Review and respond to planned visits from users.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-36 w-full" />)}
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
            <p className="mt-1 text-sm text-gray-400">New visit requests will appear here.</p>
          </div>
        )}

        <div className="space-y-6">
          {visits && visits.map((visit) => (
            <div key={visit.id} className="border border-white/10 rounded-xl p-4 space-y-4 bg-black/20">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="space-y-1">
                   <Badge variant={visit.status === 'pending' ? 'secondary' : visit.status === 'confirmed' ? 'default' : 'destructive'}
                          className={cn(visit.status === 'confirmed' && 'bg-green-600 text-white')}
                   >
                       {visit.status}
                    </Badge>
                  <p className="text-xs text-muted-foreground flex items-center"><Clock className="mr-1.5 h-3 w-3" /> Requested on: {formatDetailedDate(visit.createdAt)}</p>
                </div>
                {visit.status === 'pending' && (
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button size="sm" variant="outline" className="text-green-400 border-green-400 hover:bg-green-900/50 hover:text-green-300 flex-1" onClick={() => handleStatusUpdate(visit.id, visit.name, 'confirmed')}>
                      <Check className="h-4 w-4 mr-2" /> Confirm
                    </Button>
                    <Button size="sm" variant="outline" className="text-red-400 border-red-400 hover:bg-red-900/50 hover:text-red-300 flex-1" onClick={() => handleStatusUpdate(visit.id, visit.name, 'cancelled')}>
                      <X className="h-4 w-4 mr-2" /> Cancel
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <p className="flex items-center"><User className="h-4 w-4 mr-2 text-primary" /> <strong>{visit.name}</strong></p>
                <p className="flex items-center"><Phone className="h-4 w-4 mr-2 text-primary" /> {visit.phone}</p>
                <p className="flex items-center col-span-1 sm:col-span-2"><Calendar className="h-4 w-4 mr-2 text-primary" /> Requested Time: {visit.requestedDate}</p>
                <p className="flex items-start col-span-1 sm:col-span-2"><MessageSquare className="h-4 w-4 mr-2 mt-1 text-primary" /> <span className="flex-1">Reason: {visit.reason}</span></p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
