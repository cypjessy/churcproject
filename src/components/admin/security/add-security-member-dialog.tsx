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
import { Loader2, UserPlus, Phone, User, Shield } from 'lucide-react';
import { PopupNotification } from '@/components/PopupNotification';

const addSecurityMemberSchema = z.object({
  name: z.string().min(1, 'Please enter a name.'),
  phone: z.string().min(1, 'Please enter a phone number.'),
  team: z.enum(['A', 'B', 'C', 'D'], { required_error: 'Team assignment is required.'}),
});

type AddSecurityMemberFormValues = z.infer<typeof addSecurityMemberSchema>;

interface AddSecurityMemberDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function AddSecurityMemberDialog({ isOpen, onOpenChange }: AddSecurityMemberDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [popupContent, setPopupContent] = useState({ title: '', description: '' });

  const form = useForm<AddSecurityMemberFormValues>({
    resolver: zodResolver(addSecurityMemberSchema),
    defaultValues: {
      name: '',
      phone: '',
    },
  });

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (values: AddSecurityMemberFormValues) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database service not available.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const securityMembersRef = collection(firestore, 'securityMembers');
      await addDoc(securityMembersRef, {
        ...values,
        isActive: true,
        joinedAt: serverTimestamp(),
      });
      
      setPopupContent({
        title: 'Member Added!',
        description: `${values.name} has been added to the security team.`,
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
        description: error.message || 'Could not add the security member.',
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
            <DialogTitle>Add New Security Member</DialogTitle>
            <DialogDescription>
              Enter the details for the new security team member.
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
                name="team"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Team</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Assign a team" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="A">Team A</SelectItem>
                        <SelectItem value="B">Team B</SelectItem>
                        <SelectItem value="C">Team C</SelectItem>
                        <SelectItem value="D">Team D</SelectItem>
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
