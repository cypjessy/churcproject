
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { useAdmin } from '@/contexts/admin-context';
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus } from 'lucide-react';
import { MemberSelect } from '@/components/admin/departments/member-select';

const addChoirMemberSchema = z.object({
  memberId: z.string().min(1, 'Please select a member.'),
});

type AddChoirMemberFormValues = z.infer<typeof addChoirMemberSchema>;

interface AddChoirMemberDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function AddChoirMemberDialog({ isOpen, onOpenChange }: AddChoirMemberDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { members } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AddChoirMemberFormValues>({
    resolver: zodResolver(addChoirMemberSchema),
  });

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (values: AddChoirMemberFormValues) => {
    if (!firestore) return;

    setIsSubmitting(true);
    try {
      const memberDocRef = doc(firestore, 'members', values.memberId);
      const memberSnap = await getDoc(memberDocRef);
      if (!memberSnap.exists()) {
        throw new Error("Selected member does not exist.");
      }
      
      // Update the member document with the department
      await updateDoc(memberDocRef, {
        department: 'choir'
      });
      
      toast({
          title: 'Member Added!',
          description: `${memberSnap.data().name} has been added to the choir.`,
      });
      
      handleClose();

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Something went wrong.',
        description: error.message || 'Could not add the choir member.',
      });
    } finally {
       setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Choir Member</DialogTitle>
          <DialogDescription>
            Select an existing church member to add to the choir department.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <FormField
              control={form.control}
              name="memberId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Member</FormLabel>
                    <MemberSelect
                        availableMembers={members.filter(m => !m.department)}
                        selectedMemberId={field.value}
                        onMemberSelect={field.onChange}
                        placeholder="Search for an unassigned member..."
                    />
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
  );
}
