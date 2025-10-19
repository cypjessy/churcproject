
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
import { Loader2, UserPlus, Phone, User, Heart, Briefcase } from 'lucide-react';
import { PopupNotification } from '@/components/PopupNotification';
import { ScrollArea } from '@/components/ui/scroll-area';

const addSundaySchoolMemberSchema = z.object({
  name: z.string().min(1, 'Please enter a name.'),
  phone: z.string().min(1, 'Please enter a phone number.'),
  status: z.enum(['single', 'married'], { required_error: 'Marital status is required.'}),
  category: z.enum(['youth', 'adult'], { required_error: 'Category is required.'}),
});

type AddSundaySchoolMemberFormValues = z.infer<typeof addSundaySchoolMemberSchema>;

interface AddSundaySchoolMemberDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function AddSundaySchoolMemberDialog({ isOpen, onOpenChange }: AddSundaySchoolMemberDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [popupContent, setPopupContent] = useState({ title: '', description: '' });

  const form = useForm<AddSundaySchoolMemberFormValues>({
    resolver: zodResolver(addSundaySchoolMemberSchema),
    defaultValues: {
      name: '',
      phone: '',
    },
  });

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (values: AddSundaySchoolMemberFormValues) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database service not available.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const sundaySchoolMembersRef = collection(firestore, 'sundaySchoolMembers');
      await addDoc(sundaySchoolMembersRef, {
        ...values,
        isActive: true,
        joinedAt: serverTimestamp(),
      });
      
      setPopupContent({
        title: 'Member Added!',
        description: `${values.name} has been added to the Sunday School department.`,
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
        description: error.message || 'Could not add the member.',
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
        <DialogContent className="max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Add New Sunday School Member</DialogTitle>
            <DialogDescription>
              Enter the details for the new department member.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 flex-grow overflow-hidden flex flex-col">
              <ScrollArea className="flex-grow pr-4 -mr-4">
                  <div className="space-y-6 p-1">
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
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Marital Status</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select marital status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="single">Single</SelectItem>
                              <SelectItem value="married">Married</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="youth">Youth</SelectItem>
                              <SelectItem value="adult">Adult</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
              </ScrollArea>
              <DialogFooter className="pt-4 flex-shrink-0">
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
