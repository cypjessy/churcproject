
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Trash, Calendar, Clock, MapPin, Loader2, PlusCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';

const eventSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  location: z.string().min(1, 'Location is required'),
});

type EventFormValues = z.infer<typeof eventSchema>;

interface Event extends EventFormValues {
    id: string;
}

export default function EventsAdminPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const eventsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'events'), orderBy('date', 'desc'));
  }, [firestore]);

  const { data: events, isLoading, error } = useCollection<Event>(eventsQuery);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: '',
      date: '',
      time: '',
      location: '',
    },
  });

  const onSubmit = async (values: EventFormValues) => {
    if (!firestore) return;
    setIsSubmitting(true);
    try {
      const eventsColRef = collection(firestore, 'events');
      await addDocumentNonBlocking(eventsColRef, { ...values, createdAt: serverTimestamp() });
      
      toast({
        title: 'Event Created',
        description: `"${values.title}" has been added successfully.`,
      });
      form.reset();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: error.message || 'Could not create event.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (eventId: string, eventTitle: string) => {
    if (!firestore) return;
    if (confirm(`Are you sure you want to delete the event "${eventTitle}"?`)) {
      try {
        const eventDocRef = doc(firestore, 'events', eventId);
        await deleteDocumentNonBlocking(eventDocRef);
        toast({
          title: 'Event Deleted',
          description: `"${eventTitle}" has been deleted.`,
        });
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Error Deleting Event',
          description: error.message || 'Could not delete the event.',
        });
      }
    }
  };
  
  const getMonthAbbreviation = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString('default', { month: 'short' }).toUpperCase();
    } catch (e) {
      return 'N/A';
    }
  };
  
  const getDay = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.getDate();
    } catch (e) {
      return 'N/A';
    }
  }

  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl";


  return (
    <div className="grid lg:grid-cols-2 lg:gap-8 lg:items-start">
        <div className="lg:sticky lg:top-20">
            <Card className={cardClassName}>
                <CardHeader>
                <CardTitle>Add New Event</CardTitle>
                <CardDescription>Fill out the form to add a new event to the website.</CardDescription>
                </CardHeader>
                <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Event Title</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., Annual Community Fair" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Event Date</FormLabel>
                            <FormControl>
                            <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="time"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Event Time</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., 10:00 AM - 4:00 PM" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Event Location</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., Church Grounds" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Adding...
                        </>
                        ) : (
                            <>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Event
                            </>
                        )}
                    </Button>
                    </form>
                </Form>
                </CardContent>
            </Card>
        </div>
      
        <div className="mt-8 lg:mt-0">
            <Card className={`${cardClassName} flex flex-col`}>
                <CardHeader>
                <CardTitle>Current Events</CardTitle>
                <CardDescription>Here is a list of all upcoming events.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow overflow-hidden">
                <ScrollArea className="h-full max-h-[calc(100vh-18rem)] pr-4 -mr-4">
                    {isLoading && (
                        <div className="space-y-4">
                            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
                        </div>
                    )}
                    {error && (
                    <Alert variant="destructive">
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{error.message}</AlertDescription>
                    </Alert>
                    )}
                    {events && events.length === 0 && !isLoading && (
                    <div className="text-center py-10 border-2 border-dashed rounded-lg">
                        <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-white">No Events Found</h3>
                        <p className="mt-1 text-sm text-gray-400">Add a new event using the form on the left.</p>
                    </div>
                    )}
                    {events && events.length > 0 && (
                    <div className="space-y-4">
                        {events.map((event) => (
                        <div key={event.id} className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 rounded-xl border border-white/10 p-4 bg-black/20">
                            <div className="text-center w-20 flex-shrink-0">
                                <p className="text-primary text-xl font-bold">{getMonthAbbreviation(event.date)}</p>
                                <p className="text-white text-4xl font-extrabold">{getDay(event.date)}</p>
                            </div>
                            <div className="flex-1 space-y-1 text-center sm:text-left">
                            <h4 className="font-semibold text-lg">{event.title}</h4>
                            <p className="text-sm text-muted-foreground flex items-center justify-center sm:justify-start"><Clock className="mr-1.5 h-4 w-4" /> {event.time}</p>
                            <p className="text-sm text-muted-foreground flex items-center justify-center sm:justify-start"><MapPin className="mr-1.5 h-4 w-4" /> {event.location}</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(event.id, event.title)} className="flex-shrink-0">
                            <Trash className="h-5 w-5 text-red-500" />
                            <span className="sr-only">Delete</span>
                            </Button>
                        </div>
                        ))}
                    </div>
                    )}
                </ScrollArea>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
