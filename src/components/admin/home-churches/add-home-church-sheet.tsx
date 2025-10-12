'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Home, User, MapPin, PlusCircle, Trash2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

const memberSchema = z.object({
  name: z.string().min(1, 'Member name is required.'),
  phone: z.string().min(1, 'Phone number is required.'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Category is required' }),
});

const homeChurchSchema = z.object({
  groupName: z.string().min(1, 'Home church name is required.'),
  leaderName: z.string().min(1, 'Leader name is required.'),
  location: z.string().min(1, 'Location is required.'),
  members: z.array(memberSchema).min(1, 'Please add at least one member.'),
});

type HomeChurchFormValues = z.infer<typeof homeChurchSchema>;

interface AddHomeChurchSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const MAX_MEMBERS = 50;

export function AddHomeChurchSheet({ isOpen, onOpenChange }: AddHomeChurchSheetProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<HomeChurchFormValues>({
    resolver: zodResolver(homeChurchSchema),
    defaultValues: {
      groupName: '',
      leaderName: '',
      location: '',
      members: [{ name: '', phone: '', gender: 'male', category: 'parent' }],
    },
    mode: 'onChange',
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'members',
  });

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (values: HomeChurchFormValues) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error' });
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(firestore, 'homeChurches'), {
        ...values,
        createdAt: serverTimestamp(),
      });
      toast({ title: 'Success', description: 'Home church group created.' });
      handleClose();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Add New Home Church</DialogTitle>
          <DialogDescription>Fill in the details for the new group.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex-grow overflow-hidden flex flex-col">
            <ScrollArea className="flex-grow overflow-y-auto pr-6 -mr-6">
              <div className="space-y-8 py-4 p-1">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Group Details</h3>
                  <FormField control={form.control} name="groupName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Group Name</FormLabel>
                      <FormControl>
                        <div className="relative">
                           <Home className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                           <Input placeholder="e.g., The Pioneers" {...field} className="pl-9" />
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
                            <Input placeholder="e.g., Jane Smith" {...field} className="pl-9" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location / Estate</FormLabel>
                      <FormControl>
                         <div className="relative">
                           <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                           <Input placeholder="e.g., Langa Langa" {...field} className="pl-9" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Group Members</h3>
                    <span className="text-sm text-muted-foreground">{fields.length} / {MAX_MEMBERS}</span>
                  </div>
                  {fields.map((field, index) => (
                    <div key={field.id} className="space-y-4 p-4 border rounded-lg bg-background relative">
                       <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} className="absolute top-2 right-2 h-7 w-7"><Trash2 className="h-4 w-4" /></Button>
                        <p className="font-semibold text-foreground">Member {index + 1}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <FormField control={form.control} name={`members.${index}.name`} render={({ field }) => (
                                <FormItem><FormLabel>Member Name</FormLabel><FormControl><Input placeholder="Full Name" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                           <FormField control={form.control} name={`members.${index}.phone`} render={({ field }) => (
                                <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input placeholder="Phone" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                        </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField control={form.control} name={`members.${index}.gender`} render={({ field }) => (
                                <FormItem>
                                <FormLabel>Gender</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl>
                                    <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name={`members.${index}.category`} render={({ field }) => (
                                <FormItem>
                                <FormLabel>Category</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl>
                                    <SelectContent><SelectItem value="parent">Parent/Adult</SelectItem><SelectItem value="youth">Youth</SelectItem><SelectItem value="kid">Kid</SelectItem></SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={() => append({ name: '', phone: '', gender: 'male', category: 'parent' })} disabled={fields.length >= MAX_MEMBERS}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Member
                  </Button>
                </div>
              </div>
            </ScrollArea>
            <DialogFooter className="pt-4 gap-2 flex-shrink-0">
              <Button variant="outline" type="button" onClick={handleClose}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting || !form.formState.isValid}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Group'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
