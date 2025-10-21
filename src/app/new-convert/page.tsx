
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
import { Loader2, User, Phone, Calendar as CalendarIcon, MessageSquare, CheckCircle, ArrowLeft, HandHeart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Link from 'next/link';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SERVICE_TIMES } from '@/lib/placeholder-data';

const newConvertSchema = z.object({
  name: z.string().min(1, 'Please enter your name.'),
  phone: z.string().min(10, 'Please enter a valid phone number.'),
  decisionDate: z.date({ required_error: 'Please select the date of your decision.' }),
  serviceAttended: z.string().min(1, 'Please select the service you attended.'),
  notes: z.string().optional(),
});

type NewConvertFormValues = z.infer<typeof newConvertSchema>;

export default function NewConvertPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<NewConvertFormValues>({
    resolver: zodResolver(newConvertSchema),
    defaultValues: {
      name: '',
      phone: '',
      notes: '',
    },
    mode: 'onChange',
  });

  const onSubmit = async (values: NewConvertFormValues) => {
    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Service not available. Please try again later.',
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const newConvertsColRef = collection(firestore, 'newConverts');
      await addDocumentNonBlocking(newConvertsColRef, {
        ...values,
        isContacted: false,
        createdAt: serverTimestamp(),
      });
      

      setIsSubmitted(true);
      toast({
        title: 'Welcome to the Family!',
        description: 'Your information has been received. We are excited to walk with you on this new journey.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: error.message || 'Could not submit your information.',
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
                    <h2 className="text-2xl font-bold text-green-400 mb-2">Thank You!</h2>
                    <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                        We are celebrating with you! A member of our pastoral team will reach out to you very soon to connect and pray with you.
                    </p>
                    <div className="flex gap-4">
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
                                            <Input placeholder="For follow-up" {...field} className="pl-9" />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="decisionDate"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                <FormLabel>Date of Decision</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button
                                        variant={'outline'}
                                        className={cn('w-full pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}
                                        >
                                        {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="serviceAttended"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Service Attended</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select the service you attended" />
                                        </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {SERVICE_TIMES.map(service => (
                                                <SelectItem key={service.name} value={service.name}>{service.name}</SelectItem>
                                            ))}
                                            <SelectItem value="Other">Other / Online</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Prayer Request or Note (Optional)</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                            <Textarea placeholder="Anything you'd like to share?" {...field} className="pl-9" />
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
                                "Submit My Decision"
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
          <div className="mx-auto w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center border border-primary/50 mb-4">
              <HandHeart className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-3xl font-extrabold">I've Made a Decision</CardTitle>
          <CardDescription>
            This is the best decision you could ever make. Please share your details with us so we can connect with you.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 md:p-8">
            {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}
