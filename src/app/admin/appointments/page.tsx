
'use client';

import { useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, Timestamp } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Calendar, User, Phone, MessageSquare, Check, X, Clock, Briefcase } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDetailedDate } from '@/lib/date-utils';
import { ScrollArea } from '@/components/ui/scroll-area';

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

  const pendingAppointments = useMemo(() => appointments?.filter(a => a.status === 'pending'), [appointments]);
  const confirmedAppointments = useMemo(() => appointments?.filter(a => a.status === 'confirmed'), [appointments]);
  const cancelledAppointments = useMemo(() => appointments?.filter(a => a.status === 'cancelled'), [appointments]);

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

  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl flex flex-col h-[calc(100vh-10rem)]";

  const renderAppointmentList = (appointmentList: Appointment[] | undefined, listTitle: string) => {
    if (!appointmentList || appointmentList.length === 0) {
      return (
        <div className="text-center py-10 border-2 border-dashed rounded-lg mt-4">
          <Briefcase className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-white">No {listTitle} Appointments</h3>
          <p className="mt-1 text-sm text-gray-400">New requests will appear in the 'Pending' tab.</p>
        </div>
      );
    }

    return (
      <div className="space-y-6 mt-4">
        {appointmentList.map((appointment) => (
          <div key={appointment.id} className="border border-white/10 rounded-xl p-4 space-y-4 bg-black/20">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div className="space-y-1">
                 <Badge variant={appointment.status === 'pending' ? 'secondary' : appointment.status === 'confirmed' ? 'default' : 'destructive'}
                        className={cn(
                          appointment.status === 'pending' && 'bg-yellow-500 text-black',
                          appointment.status === 'confirmed' && 'bg-green-600 text-white',
                          appointment.status === 'cancelled' && 'bg-red-600 text-white'
                        )}
                 >
                     {appointment.status}
                  </Badge>
                <p className="text-xs text-muted-foreground flex items-center"><Clock className="mr-1.5 h-3 w-3" /> Requested on: {formatDetailedDate(appointment.createdAt)}</p>
              </div>
              {appointment.status === 'pending' && (
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button size="sm" variant="outline" className="text-green-400 border-green-400 hover:bg-green-900/50 hover:text-green-300 flex-1" onClick={() => handleStatusUpdate(appointment.id, appointment.name, 'confirmed')}>
                    <Check className="h-4 w-4 mr-2" /> Confirm
                  </Button>
                  <Button size="sm" variant="outline" className="text-red-400 border-red-400 hover:bg-red-900/50 hover:text-red-300 flex-1" onClick={() => handleStatusUpdate(appointment.id, appointment.name, 'cancelled')}>
                    <X className="h-4 w-4 mr-2" /> Cancel
                  </Button>
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <p className="flex items-center"><User className="h-4 w-4 mr-2 text-primary" /> <strong>{appointment.name}</strong></p>
              <p className="flex items-center"><Phone className="h-4 w-4 mr-2 text-primary" /> {appointment.phone}</p>
              <p className="flex items-center col-span-1 sm:col-span-2"><Calendar className="h-4 w-4 mr-2 text-primary" /> Requested Time: {appointment.requestedDate}</p>
              <p className="flex items-start col-span-1 sm:col-span-2"><MessageSquare className="h-4 w-4 mr-2 mt-1 text-primary" /> <span className="flex-1">Reason: {appointment.reason}</span></p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Card className={cardClassName}>
      <CardHeader className="flex-shrink-0">
        <CardTitle>Manage Appointments</CardTitle>
        <CardDescription>Review and respond to appointment requests from users.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow overflow-hidden flex flex-col">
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
        
        {appointments && (
            <Tabs defaultValue="pending" className="flex flex-col flex-grow overflow-hidden">
                <TabsList className="grid w-full grid-cols-3 flex-shrink-0">
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
                    <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
                </TabsList>
                <div className="flex-grow overflow-hidden relative">
                  <ScrollArea className="absolute inset-0 pr-4 -mr-4">
                      <TabsContent value="pending">
                          {renderAppointmentList(pendingAppointments, "Pending")}
                      </TabsContent>
                      <TabsContent value="confirmed">
                          {renderAppointmentList(confirmedAppointments, "Confirmed")}
                      </TabsContent>
                      <TabsContent value="cancelled">
                          {renderAppointmentList(cancelledAppointments, "Cancelled")}
                      </TabsContent>
                  </ScrollArea>
                </div>
            </Tabs>
        )}
      </CardContent>
    </Card>
  );
}
