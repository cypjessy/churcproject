'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { doc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { Calendar as CalendarIcon, Edit, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import type { Sermon } from '@/contexts/admin-context';

const sermonSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long.'),
  speaker: z.string().min(3, 'Speaker name is required.'),
  date: z.date({ required_error: 'A date for the sermon is required.' }),
  videoUrl: z.string().url({ message: 'Please enter a valid YouTube URL.' }),
});

type SermonFormValues = z.infer<typeof sermonSchema>;

interface EditSermonSheetProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    sermon: Sermon | null;
}

export function EditSermonSheet({ isOpen, onOpenChange, sermon }: EditSermonSheetProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<SermonFormValues>({
    resolver: zodResolver(sermonSchema),
    mode: 'onChange',
  });
  
  useEffect(() => {
    if (sermon && isOpen) {
      const dateObject = sermon.date instanceof Timestamp ? sermon.date.toDate() : sermon.date;
      form.reset({
        title: sermon.title,
        speaker: sermon.speaker,
        videoUrl: sermon.videoUrl,
        date: dateObject,
      });
    }
  }, [sermon, form, isOpen]);


  const handleClose = () => {
    onOpenChange(false);
  }

  const onSubmit = async (values: SermonFormValues) => {
    if (!firestore || !sermon) {
      toast({ variant: 'destructive', title: 'Error' });
      return;
    }

    setIsSubmitting(true);
    try {
      const sermonRef = doc(firestore, 'sermons', sermon.id);
      await updateDoc(sermonRef, {
        ...values,
        updatedAt: serverTimestamp(),
      });
      
      toast({ title: 'Success', description: 'Sermon details updated successfully.' });
      handleClose();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg">
            <SheetHeader>
                <SheetTitle>Edit Sermon</SheetTitle>
                <SheetDescription>
                    Update the details for "{sermon?.title}".
                </SheetDescription>
            </SheetHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-6">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Sermon Title</FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                     <FormField control={form.control} name="speaker" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Speaker</FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="date" render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Date Preached</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button
                                            variant={"outline"}
                                            className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                        >
                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="videoUrl" render={({ field }) => (
                        <FormItem>
                            <FormLabel>YouTube Video URL</FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <SheetFooter className="pt-4 gap-2">
                         <Button variant="outline" type="button" onClick={handleClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                            ) : (
                                <><Edit className="mr-2 h-4 w-4" /> Save Changes</>
                            )}
                        </Button>
                    </SheetFooter>
                </form>
            </Form>
        </SheetContent>
    </Sheet>
  );
}
