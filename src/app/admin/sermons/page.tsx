
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, query, orderBy, doc } from 'firebase/firestore';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Trash, Clapperboard, User, Calendar, Link as LinkIcon, Loader2, PlusCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SermonPlayer } from '@/components/sermon-player';

const sermonSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  speaker: z.string().min(1, 'Speaker is required'),
  date: z.string().min(1, 'Date is required'),
  videoUrl: z.string().url('Please enter a valid YouTube URL'),
});

type SermonFormValues = z.infer<typeof sermonSchema>;

interface Sermon extends SermonFormValues {
    id: string;
}

export default function SermonsAdminPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sermonsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'sermons'), orderBy('date', 'desc'));
  }, [firestore]);

  const { data: sermons, isLoading, error } = useCollection<Sermon>(sermonsQuery);

  const form = useForm<SermonFormValues>({
    resolver: zodResolver(sermonSchema),
    defaultValues: {
      title: '',
      speaker: '',
      date: '',
      videoUrl: '',
    },
  });

  const onSubmit = async (values: SermonFormValues) => {
    if (!firestore) return;
    setIsSubmitting(true);
    try {
      const sermonsColRef = collection(firestore, 'sermons');
      await addDocumentNonBlocking(sermonsColRef, { ...values, createdAt: serverTimestamp() });
      
      toast({
        title: 'Sermon Added',
        description: `"${values.title}" has been added successfully.`,
      });
      form.reset();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: error.message || 'Could not add sermon.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (sermonId: string, sermonTitle: string) => {
    if (!firestore) return;
    if (confirm(`Are you sure you want to delete the sermon "${sermonTitle}"?`)) {
      try {
        const sermonDocRef = doc(firestore, 'sermons', sermonId);
        await deleteDocumentNonBlocking(sermonDocRef);
        toast({
          title: 'Sermon Deleted',
          description: `"${sermonTitle}" has been deleted.`,
        });
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Error Deleting Sermon',
          description: error.message || 'Could not delete the sermon.',
        });
      }
    }
  };

  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl";

  return (
    <div className="grid lg:grid-cols-3 lg:gap-8 lg:items-start">
        <div className="lg:sticky lg:top-20">
            <Card className={cardClassName}>
                <CardHeader>
                <CardTitle>Add New Sermon</CardTitle>
                <CardDescription>Fill out the form to add a new sermon to the archive.</CardDescription>
                </CardHeader>
                <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Sermon Title</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., Living a Life of Purpose" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="speaker"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Speaker</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., Pastor John Doe" {...field} />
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
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                            <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="videoUrl"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>YouTube Video URL</FormLabel>
                            <FormControl>
                            <Input placeholder="https://www.youtube.com/watch?v=..." {...field} />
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
                            Add Sermon
                            </>
                        )}
                    </Button>
                    </form>
                </Form>
                </CardContent>
            </Card>
        </div>
      
        <div className="mt-8 lg:mt-0 lg:col-span-2">
            <Card className={`${cardClassName} flex flex-col`}>
                <CardHeader>
                <CardTitle>Sermon Archive</CardTitle>
                <CardDescription>Here is a list of all sermons.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow overflow-hidden">
                    <ScrollArea className="h-full max-h-[1200px] pr-4 -mr-4">
                        {isLoading && (
                            <div className="space-y-4">
                                {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
                            </div>
                        )}
                        {error && (
                        <Alert variant="destructive">
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error.message}</AlertDescription>
                        </Alert>
                        )}
                        {sermons && sermons.length === 0 && !isLoading && (
                        <div className="text-center py-10 border-2 border-dashed rounded-lg">
                            <Clapperboard className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-white">No Sermons Found</h3>
                            <p className="mt-1 text-sm text-gray-400">Add a new sermon using the form on the left.</p>
                        </div>
                        )}
                        {sermons && sermons.length > 0 && (
                        <div className="space-y-6">
                            {sermons.map((sermon) => (
                            <div key={sermon.id} className="flex flex-col space-y-4 rounded-xl border border-white/10 p-4 bg-black/20">
                                <SermonPlayer videoUrl={sermon.videoUrl} title={sermon.title} />
                                <div className="flex-1 space-y-2">
                                    <h4 className="font-semibold text-lg">{sermon.title}</h4>
                                    <p className="text-sm text-muted-foreground flex items-center"><User className="mr-1.5 h-4 w-4" /> {sermon.speaker}</p>
                                    <p className="text-sm text-muted-foreground flex items-center"><Calendar className="mr-1.5 h-4 w-4" /> {new Date(sermon.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                </div>
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(sermon.id, sermon.title)} className="self-start">
                                <Trash className="h-4 w-4 mr-2" />
                                Delete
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
