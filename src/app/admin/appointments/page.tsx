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
import { Calendar, User, Phone, MessageSquare, Check, X, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Appointment {
  id: string;
  name: string;
  phone: string;
  reason: string;
  requestedDate: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: Timestamp;
}

export default function AppointmentsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const appointmentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'appointments'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: appointments, isLoading, error } = useCollection<Appointment>(appointmentsQuery);

  const handleStatusUpdate = async (id: string, name: string, status: 'confirmed' | 'cancelled') => {
    if (!firestore) return;
    const appointmentRef = doc(firestore, 'appointments', id);
    try {
      updateDocumentNonBlocking(appointmentRef, { status });
      toast({
        title: 'Appointment Updated',
        description: `Appointment for ${name} has been ${status}.`,
      });
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error updating appointment',
        description: e.message || 'Could not update the appointment status.',
      });
    }
  };
  
  const formatDate = (timestamp: Timestamp | undefined) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp.seconds * 1000).toLocaleString();
  };

  return (
    <Card className="bg-white dark:bg-gray-800/50 backdrop-blur-sm border border-gray-200 dark:border-white/20 rounded-2xl shadow-lg">
      <CardHeader>
        <CardTitle>Manage Appointments</CardTitle>
        <CardDescription>Review and respond to appointment requests from users.</CardDescription>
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

        {appointments && appointments.length === 0 && !isLoading && (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No Appointments Found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">New appointment requests will appear here.</p>
          </div>
        )}

        <div className="space-y-6">
          {appointments && appointments.map((appt) => (
            <div key={appt.id} className="border rounded-xl p-4 space-y-4 bg-gray-50 dark:bg-gray-900/50">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="space-y-1">
                   <Badge variant={appt.status === 'pending' ? 'secondary' : appt.status === 'confirmed' ? 'default' : 'destructive'}
                          className={cn(appt.status === 'confirmed' && 'bg-green-600 text-white')}
                   >
                       {appt.status}
                    </Badge>
                  <p className="text-xs text-muted-foreground flex items-center"><Clock className="mr-1.5 h-3 w-3" /> Requested on: {formatDate(appt.createdAt)}</p>
                </div>
                {appt.status === 'pending' && (
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button size="sm" variant="outline" className="text-green-600 border-green-600 hover:bg-green-100 hover:text-green-700 flex-1" onClick={() => handleStatusUpdate(appt.id, appt.name, 'confirmed')}>
                      <Check className="h-4 w-4 mr-2" /> Confirm
                    </Button>
                    <Button size="sm" variant="outline" className="text-red-600 border-red-600 hover:bg-red-100 hover:text-red-700 flex-1" onClick={() => handleStatusUpdate(appt.id, appt.name, 'cancelled')}>
                      <X className="h-4 w-4 mr-2" /> Cancel
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <p className="flex items-center"><User className="h-4 w-4 mr-2 text-primary" /> <strong>{appt.name}</strong></p>
                <p className="flex items-center"><Phone className="h-4 w-4 mr-2 text-primary" /> {appt.phone}</p>
                <p className="flex items-center col-span-1 sm:col-span-2"><Calendar className="h-4 w-4 mr-2 text-primary" /> Requested Time: {appt.requestedDate}</p>
                <p className="flex items-start col-span-1 sm:col-span-2"><MessageSquare className="h-4 w-4 mr-2 mt-1 text-primary" /> <span className="flex-1">Reason: {appt.reason}</span></p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
