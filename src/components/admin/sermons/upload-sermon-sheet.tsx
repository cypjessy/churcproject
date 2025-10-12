'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { Calendar as CalendarIcon, Clapperboard, User, Video, UploadCloud, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { PopupNotification } from '@/components/PopupNotification';
import { ScrollArea } from '@/components/ui/scroll-area';

const sermonSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long.'),
  speaker: z.string().min(3, 'Speaker name is required.'),
  date: z.date({ required_error: 'A date for the sermon is required.' }),
  videoUrl: z.string().url({ message: 'Please enter a valid YouTube URL.' }),
});

type SermonFormValues = z.infer<typeof sermonSchema>;

interface UploadSermonSheetProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
}

export function UploadSermonSheet({ isOpen, onOpenChange }: UploadSermonSheetProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [popupContent, setPopupContent] = useState({ title: '', description: '' });

  const form = useForm<SermonFormValues>({
    resolver: zodResolver(sermonSchema),
    defaultValues: {
        title: '',
        speaker: '',
        videoUrl: '',
        date: undefined,
    },
    mode: 'onChange',
  });

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  }

  const onSubmit = async (values: SermonFormValues) => {
    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Firestore is not available. Please try again.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const sermonsColRef = collection(firestore, 'sermons');
      await addDoc(sermonsColRef, {
        ...values,
        createdAt: serverTimestamp(),
      });
      
      setPopupContent({
        title: 'Sermon Uploaded!',
        description: `"${values.title}" has been added.`,
      });
      setShowSuccessPopup(true);

      setTimeout(() => {
        handleClose();
        // Reset submitting state after closing to prevent state updates on unmounted component
        setTimeout(() => setIsSubmitting(false), 300);
      }, 2000);


    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: error.message || 'Could not upload the sermon.',
      });
      setIsSubmitting(false);
    }
  };

  return (
    <>
        <PopupNotification
            show={showSuccessPopup}
            onClose={() => setShowSuccessPopup(false)}
            title={popupContent.title}
            description={popupContent.description}
            icon={UploadCloud}
            position="bottom-right"
        />
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Upload New Sermon</DialogTitle>
                    <DialogDescription>
                        Fill in the details below to add a new sermon to the archive.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex-grow overflow-hidden flex flex-col">
                        <ScrollArea className="flex-grow pr-6 -mr-6">
                            <div className="space-y-6 p-1">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Sermon Title</FormLabel>
                                        <FormControl>
                                        <div className="relative">
                                            <Clapperboard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input placeholder="e.g., The Power of Forgiveness" {...field} className="pl-9" />
                                        </div>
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
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input placeholder="e.g., Pastor Mark Keitany" {...field} className="pl-9" />
                                        </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="date"
                                    render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Date Preached</FormLabel>
                                        <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                            <Button
                                                variant={"outline"}
                                                className={cn(
                                                "w-full pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                                )}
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
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="videoUrl"
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>YouTube Video URL</FormLabel>
                                        <FormControl>
                                        <div className="relative">
                                            <Video className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input placeholder="https://www.youtube.com/watch?v=..." {...field} className="pl-9" />
                                        </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                            </div>
                        </ScrollArea>
                        <DialogFooter className="pt-4 gap-2 flex-shrink-0">
                             <Button variant="outline" type="button" onClick={handleClose}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Uploading...
                                </>
                                ) : (
                                <>
                                    <UploadCloud className="mr-2 h-4 w-4" />
                                    Upload Sermon
                                </>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    </>
  );
}
