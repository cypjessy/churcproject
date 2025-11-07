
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User, Phone, Calendar, MessageSquare, CheckCircle, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Link from 'next/link';

const phoneSchema = z.string()
  .transform(val => val.replace(/\s/g, ''))
  .refine(val => /^\+254\d{9}$/.test(val), {
    message: 'Please enter a valid 10-digit number starting with 7 or 1 (e.g., +254 712 345 678).',
  });

const appointmentSchema = z.object({
  name: z.string().min(1, 'Please enter your name.'),
  phone: phoneSchema,
  reason: z.string().min(10, 'Please provide a brief reason for your appointment.'),
  requestedDate: z.string().min(1, 'Please suggest a preferred date and time.'),
});

type AppointmentFormValues = z.infer<typeof appointmentSchema>;

export default function BookAppointmentPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      name: '',
      phone: '+254',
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
        phone: values.phone.replace(/\s/g, ''), // Sanitize phone number
        status: 'pending',
        isImportant: false,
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
  
  const renderContent = () => {
       if (isSubmitted) {
            return (
                 <div className="flex flex-col items-center justify-center text-center p-8 h-full">
                    <div className="w-16 h-16 bg-green-900/50 rounded-full flex items-center justify-center border border-green-400 mb-6">
                        <CheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-green-400 mb-2">Request Submitted!</h2>
                    <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                        Thank you for reaching out. We will review your request and contact you soon to confirm your appointment.
                    </p>
                    <div className="flex gap-4">
                        <Button variant="outline" onClick={() => { setIsSubmitted(false); form.reset(); }}>
                            Book Another
                        </Button>
                        <Button asChild>
                            <Link href="/">Return to Home</Link>
                        </Button>
                    </div>
                </div>
            )
        }
        
        return (
            <>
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
                                  <Input
                                    placeholder="e.g., +254 712 345 678"
                                    {...field}
                                    className="pl-9"
                                    onChange={(e) => {
                                      if (!e.target.value.startsWith('+254')) {
                                        field.onChange('+254');
                                      } else {
                                        field.onChange(e.target.value);
                                      }
                                    }}
                                  />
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
                        <div className="pt-4">
                            <Button 
                            type="submit" 
                            disabled={isSubmitting || !form.formState.isValid}
                            className="w-full"
                            size="lg"
                            >
                            {isSubmitting ? (
                                <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Submitting...
                                </>
                            ) : (
                                "Send Request"
                            )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </>
        )
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-24 px-4 bg-gray-900">
      <Card className="w-full max-w-2xl shadow-2xl bg-slate-900/50 border border-white/10 relative">
         <Link href="/" passHref>
            <Button variant="ghost" size="icon" className="absolute top-4 left-4 z-10 text-white">
                <ArrowLeft className="h-6 w-6" />
                <span className="sr-only">Back to Home</span>
            </Button>
        </Link>
        <CardHeader className="text-center pt-16">
          <CardTitle className="text-3xl font-extrabold">Book an Appointment</CardTitle>
          <CardDescription>
            Request a meeting with the pastor. Fill out the form below and we'll contact you to confirm.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 md:p-8">
            {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}

    