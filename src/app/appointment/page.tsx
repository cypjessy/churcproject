
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User, Phone, Calendar, MessageSquare, CheckCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const appointmentSchema = z.object({
  name: z.string().min(1, 'Please enter your name.'),
  phone: z.string().min(10, 'Please enter a valid phone number.'),
  reason: z.string().min(10, 'Please provide a brief reason for your appointment.'),
  requestedDate: z.string().min(1, 'Please suggest a preferred date and time.'),
});

type AppointmentFormValues = z.infer<typeof appointmentSchema>;

export default function AppointmentPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      name: '',
      phone: '',
      reason: '',
      requestedDate: '',
    },
    mode: 'onChange',
  });

  const onSubmit = async (values: AppointmentFormValues) => {
    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Booking service not available. Please try again later.',
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const appointmentsColRef = collection(firestore, 'appointments');
      await addDocumentNonBlocking(appointmentsColRef, {
        ...values,
        status: 'pending',
        isImportant: false, // Defaulting this as AI is removed
        createdAt: serverTimestamp(),
      });
      
      setIsSubmitted(true);
      toast({
        title: 'Request Sent!',
        description: 'Your appointment request has been submitted. We will contact you shortly.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: error.message || 'Could not submit your request.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
        <div className="min-h-screen flex items-center justify-center py-24 px-4 bg-gray-900">
            <Card className="w-full max-w-lg text-center p-8 shadow-2xl bg-slate-900/50 border border-white/10">
                <div className="w-16 h-16 bg-green-900/50 rounded-full flex items-center justify-center mx-auto border border-green-400 mb-6">
                    <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
                <h2 className="text-2xl font-bold text-green-400 mb-2">Request Submitted!</h2>
                <p className="text-muted-foreground mb-6">
                    Thank you for reaching out. Your request for an appointment has been received. Our team will review it and you can check the status on our website using your phone number.
                </p>
                <div className="flex gap-4 justify-center">
                    <Button asChild>
                        <Link href="/">Return to Home</Link>
                    </Button>
                    <Button variant="outline" onClick={() => { setIsSubmitted(false); form.reset(); }}>
                        Book Another
                    </Button>
                </div>
            </Card>
        </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-24 px-4 bg-gray-900">
      <Card className="w-full max-w-lg shadow-2xl bg-slate-900/50 border border-white/10 relative">
        <Link href="/" passHref>
            <Button variant="ghost" size="icon" className="absolute top-4 left-4 z-10 text-white">
                <ArrowLeft className="h-6 w-6" />
                <span className="sr-only">Back to Home</span>
            </Button>
        </Link>
        <CardHeader className="text-center pt-16">
          <CardTitle className="text-3xl font-extrabold">Book an Appointment</CardTitle>
          <CardDescription>
            Request a meeting with the pastor. Fill out the form below.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="e.g., Jane Doe" {...field} className="pl-9" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="e.g., 0712345678" {...field} className="pl-9" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="requestedDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preferred Date & Time</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="e.g., This Friday afternoon" {...field} className="pl-9" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reason for Appointment</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Textarea placeholder="Briefly explain the reason for your visit..." {...field} className="pl-9" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  disabled={isSubmitting || !form.formState.isValid}
                  className="w-full"
                  size="lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    "Send Request"
                  )}
                </Button>
              </form>
            </Form>
        </CardContent>
      </Card>
    </div>
  );
}
