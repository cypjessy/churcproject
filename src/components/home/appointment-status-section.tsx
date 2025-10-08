
'use client';

import { useState } from 'react';
import { useFirestore } from '@/firebase';
import { collection, query, where, getDocs, orderBy, limit, Timestamp } from 'firebase/firestore';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Search, AlertCircle, CheckCircle, XCircle, Clock, Repeat, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDetailedDate } from '@/lib/date-utils';

interface Appointment {
  id: string;
  name: string;
  reason: string;
  requestedDate: string;
  rescheduledDate?: string;
  rescheduleMessage?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'rescheduled';
  createdAt: Timestamp;
}

export function AppointmentStatusSection() {
  const firestore = useFirestore();
  const [phone, setPhone] = useState('');
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !phone) {
      setError('Please enter a phone number.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAppointment(null);
    setSearched(true);

    try {
      const appointmentsRef = collection(firestore, 'appointments');
      const q = query(
        appointmentsRef, 
        where('phone', '==', phone.trim()),
        orderBy('createdAt', 'desc'),
        limit(1)
      );

      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setAppointment(null);
      } else {
        const doc = querySnapshot.docs[0];
        setAppointment({ id: doc.id, ...doc.data() } as Appointment);
      }
    } catch (err: any) {
      console.error('Error fetching appointment:', err);
      setError('An error occurred while fetching your appointment status. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const getStatusInfo = (status: Appointment['status']) => {
    switch (status) {
      case 'confirmed':
        return {
          icon: CheckCircle,
          color: 'text-green-400',
          bgColor: 'bg-green-900/50',
          borderColor: 'border-green-500/50',
          title: 'Appointment Confirmed',
          description: "We're looking forward to seeing you. Please arrive a few minutes early."
        };
      case 'rescheduled':
        return {
          icon: Repeat,
          color: 'text-blue-400',
          bgColor: 'bg-blue-900/50',
          borderColor: 'border-blue-500/50',
          title: 'Appointment Rescheduled',
          description: 'Our team has proposed a new time for your appointment. Please see the details below.'
        };
      case 'cancelled':
        return {
          icon: XCircle,
          color: 'text-red-400',
          bgColor: 'bg-red-900/50',
          borderColor: 'border-red-500/50',
          title: 'Appointment Cancelled',
          description: 'This appointment has been cancelled. Please contact us if you need to reschedule.'
        };
      case 'pending':
      default:
        return {
          icon: Clock,
          color: 'text-yellow-400',
          bgColor: 'bg-yellow-900/50',
          borderColor: 'border-yellow-500/50',
          title: 'Appointment Pending',
          description: 'Your request has been received. Our team will contact you shortly to confirm the details.'
        };
    }
  };

  const renderStatusCard = () => {
    if (!searched) return null;
    
    if (isLoading) {
       return (
        <div className="flex items-center justify-center p-8 mt-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      );
    }
    
    if (error) {
       return (
         <Alert variant="destructive" className="mt-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
       )
    }
    
    if (!appointment) {
      return (
         <Alert className="mt-6 border-yellow-500/50 text-yellow-400">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>No Appointment Found</AlertTitle>
            <AlertDescription>We couldn't find an appointment matching that phone number. Please ensure the number is correct or contact us directly.</AlertDescription>
        </Alert>
      )
    }

    const statusInfo = getStatusInfo(appointment.status);
    const StatusIcon = statusInfo.icon;

    return (
       <Card className={cn("mt-8 text-white", statusInfo.bgColor, statusInfo.borderColor)}>
        <CardHeader>
          <div className="flex items-center gap-3">
              <StatusIcon className={cn("h-8 w-8", statusInfo.color)} />
              <div>
                <CardTitle className={statusInfo.color}>{statusInfo.title}</CardTitle>
                 <CardDescription className="capitalize">Status: {appointment.status}</CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-300">{statusInfo.description}</p>
          <div className="text-sm space-y-2 pt-4 border-t border-white/10">
            <p><strong>Name:</strong> {appointment.name}</p>
            <p><strong>Reason:</strong> {appointment.reason}</p>
            <p className={cn(appointment.status === 'rescheduled' && 'line-through text-slate-400')}>
                <strong>Originally Requested:</strong> {appointment.requestedDate}
            </p>
            {appointment.status === 'rescheduled' && appointment.rescheduledDate && (
              <>
                <p className="p-2 bg-blue-500/20 rounded-md"><strong>New Proposed Time:</strong> {appointment.rescheduledDate}</p>
                {appointment.rescheduleMessage && (
                   <div className="p-2 bg-slate-700/50 rounded-md flex items-start gap-2">
                     <MessageSquare className="h-4 w-4 mt-0.5 text-slate-400 flex-shrink-0" />
                     <p>
                       <strong>Note from Pastor:</strong> {appointment.rescheduleMessage}
                     </p>
                   </div>
                )}
              </>
            )}
            <p><strong>Request Sent:</strong> {formatDetailedDate(appointment.createdAt)}</p>
          </div>
        </CardContent>
      </Card>
    )
  };


  return (
    <section id="appointment-status" className="py-20 md:py-28 bg-inherit">
      <div className="container mx-auto px-6 max-w-2xl text-center">
        <h2 className="text-4xl font-extrabold text-white mb-4">Check Your Appointment</h2>
        <p className="text-lg text-gray-300 mb-8">
          Enter the phone number you used to book your appointment to see its current status.
        </p>

        <form onSubmit={handleCheckStatus} className="flex flex-col sm:flex-row items-center gap-4">
          <Input
            type="tel"
            placeholder="Enter your phone number (e.g., +254...)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="flex-grow text-center sm:text-left"
            required
          />
          <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isLoading}>
            <Search className="mr-2 h-4 w-4" />
            {isLoading ? 'Checking...' : 'Check Status'}
          </Button>
        </form>

        <div className="mt-6 text-left">
           {renderStatusCard()}
        </div>
      </div>
    </section>
  );
}
