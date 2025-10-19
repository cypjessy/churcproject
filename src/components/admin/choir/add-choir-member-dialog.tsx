
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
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
import { Loader2, UserPlus, Phone, User, Mic } from 'lucide-react';
import { PopupNotification } from '@/components/PopupNotification';

const addChoirMemberSchema = z.object({
  name: z.string().min(1, 'Please enter a name.'),
  phone: z.string().min(1, 'Please enter a phone number.'),
  voicePart: z.enum(['Soprano', 'Alto', 'Tenor', 'Bass'], { required_error: 'Voice part is required.'}),
});

type AddChoirMemberFormValues = z.infer<typeof addChoirMemberSchema>;

interface AddChoirMemberDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function AddChoirMemberDialog({ isOpen, onOpenChange }: AddChoirMemberDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [popupContent, setPopupContent] = useState({ title: '', description: '' });

  const form = useForm<AddChoirMemberFormValues>({
    resolver: zodResolver(addChoirMemberSchema),
    defaultValues: {
      name: '',
      phone: '',
    },
  });

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (values: AddChoirMemberFormValues) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database service not available.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const choirMembersRef = collection(firestore, 'choirMembers');
      await addDoc(choirMembersRef, {
        ...values,
        isActive: true,
        joinedAt: serverTimestamp(),
      });
      
      setPopupContent({
        title: 'Member Added!',
        description: `${values.name} has been added to the choir.`,
      });
      setShowSuccessPopup(true);
      
      setTimeout(() => {
        handleClose();
        setTimeout(() => setIsSubmitting(false), 300);
      }, 2000);

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Something went wrong.',
        description: error.message || 'Could not add the choir member.',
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
          icon={UserPlus}
          position="bottom-right"
      />
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Choir Member</DialogTitle>
            <DialogDescription>
              Enter the details for the new choir member.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Member's full name" {...field} className="pl-9" />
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
                name="voicePart"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Voice Part</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Assign a voice part" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Soprano">Soprano</SelectItem>
                        <SelectItem value="Alto">Alto</SelectItem>
                        <SelectItem value="Tenor">Tenor</SelectItem>
                        <SelectItem value="Bass">Bass</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <UserPlus className="mr-2 h-4 w-4" />
                  )}
                  Add Member
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}

    