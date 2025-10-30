'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { useAdmin } from '@/contexts/admin-context';
import { collection, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus } from 'lucide-react';

const addSecurityMemberSchema = z.object({
  memberId: z.string().min(1, 'Please select a member.'),
});

type AddSecurityMemberFormValues = z.infer<typeof addSecurityMemberSchema>;

interface AddSecurityMemberDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function AddSecurityMemberDialog({ isOpen, onOpenChange }: AddSecurityMemberDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { members, securityMembers } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AddSecurityMemberFormValues>({
    resolver: zodResolver(addSecurityMemberSchema),
  });

  const availableMembers = React.useMemo(() => {
    if (!securityMembers || !members) return [];
    const assignedMemberIds = new Set(securityMembers.map(sm => sm.memberId));
    return members.filter(m => !assignedMemberIds.has(m.id));
  }, [members, securityMembers]);

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (values: AddSecurityMemberFormValues) => {
    if (!firestore) return;
    setIsSubmitting(true);
    try {
      const memberDocRef = doc(firestore, 'members', values.memberId);
      const memberSnap = await getDoc(memberDocRef);
      if (!memberSnap.exists()) {
        throw new Error("Selected member does not exist.");
      }
      const memberData = memberSnap.data();

      await addDoc(collection(firestore, 'securityMembers'), {
        memberId: values.memberId,
        name: memberData.name,
        phone: memberData.phone,
        status: memberData.maritalStatus || 'single',
        category: memberData.category || 'adult',
        isActive: true,
        joinedAt: serverTimestamp(),
      });
      
      toast({
        title: 'Member Added!',
        description: `${memberData.name} has been added to the security team.`,
      });
      handleClose();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Something went wrong.',
        description: error.message || 'Could not add the security member.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Security Member</DialogTitle>
          <DialogDescription>
            Select an existing church member to add to the security department.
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
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an available member" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableMembers.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                Add Member
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
