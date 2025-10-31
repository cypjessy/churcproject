
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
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
import { useToast } from '@/hooks/use-toast';
import { Loader2, Home, User, MapPin } from 'lucide-react';
import type { HomeChurch } from '@/contexts/admin-context';

const homeChurchSchema = z.object({
  groupName: z.string().min(1, 'Home church name is required.'),
  leaderName: z.string().min(1, 'Leader name is required.'),
  location: z.string().min(1, 'Location is required.'),
});

type HomeChurchFormValues = z.infer<typeof homeChurchSchema>;

interface EditHomeChurchSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  homeChurch: HomeChurch | null;
}

export function EditHomeChurchSheet({ isOpen, onOpenChange, homeChurch }: EditHomeChurchSheetProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<HomeChurchFormValues>({
    resolver: zodResolver(homeChurchSchema),
    defaultValues: {
      groupName: '',
      leaderName: '',
      location: '',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (homeChurch && isOpen) {
      form.reset({
        groupName: homeChurch.groupName,
        leaderName: homeChurch.leaderName,
        location: homeChurch.location,
      });
    }
  }, [homeChurch, form, isOpen]);

  const handleClose = () => {
    onOpenChange(false);
  };

  const onSubmit = async (values: HomeChurchFormValues) => {
    if (!firestore || !homeChurch) {
      toast({ variant: 'destructive', title: 'Error' });
      return;
    }

    setIsSubmitting(true);
    const docRef = doc(firestore, 'homeChurches', homeChurch.id);
    try {
      await updateDoc(docRef, values);
      toast({ title: 'Success', description: 'Home church group updated.' });
      handleClose();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit Home Church</SheetTitle>
          <SheetDescription>Update the details for the "{homeChurch?.groupName}" group.</SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-6">
              <FormField control={form.control} name="groupName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Group Name</FormLabel>
                  <FormControl>
                    <div className="relative">
                        <Home className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input {...field} className="pl-9" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="leaderName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Leader's Name</FormLabel>
                  <FormControl>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input {...field} className="pl-9" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="location" render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input {...field} className="pl-9" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            <SheetFooter className="pt-4 gap-2">
              <Button variant="outline" type="button" onClick={handleClose}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting || !form.formState.isValid}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Changes'}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
