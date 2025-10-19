
'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useAdmin } from '@/contexts/admin-context';
import { collection, addDoc, serverTimestamp, getDocs, query, where } from 'firebase/firestore';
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
import { Loader2, UserPlus, Shield } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFirebase } from '@/firebase';

const addUsherSchema = z.object({
  memberId: z.string().min(1, 'Please select a member.'),
  team: z.enum(['A', 'B', 'C', 'D'], { required_error: 'Please assign a team.' }),
});

type AddUsherFormValues = z.infer<typeof addUsherSchema>;

interface AddUsherSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function AddUsherSheet({ isOpen, onOpenChange }: AddUsherSheetProps) {
  const { toast } = useToast();
  const { firestore } = useFirebase();
  const { members: allMembers, ushers: allUshers } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AddUsherFormValues>({
    resolver: zodResolver(addUsherSchema),
  });

  const availableMembers = useMemo(() => {
    if (!allMembers || !allUshers) return [];
    const usherMemberIds = new Set(allUshers.map(u => u.memberId));
    return allMembers.filter(member => !usherMemberIds.has(member.id));
  }, [allMembers, allUshers]);

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (values: AddUsherFormValues) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database service not available.' });
      return;
    }

    setIsSubmitting(true);
    try {
      // Check if member is already an usher
      const ushersRef = collection(firestore, 'ushers');
      const q = query(ushersRef, where("memberId", "==", values.memberId));
      const existingUsherSnapshot = await getDocs(q);

      if (!existingUsherSnapshot.empty) {
        toast({
          variant: 'destructive',
          title: 'Already an Usher',
          description: 'This member is already part of the ushering team.',
        });
        setIsSubmitting(false);
        return;
      }
      
      const selectedMember = allMembers.find(m => m.id === values.memberId);
      if (!selectedMember) {
        throw new Error("Selected member not found.");
      }

      await addDoc(ushersRef, {
        memberId: values.memberId,
        name: selectedMember.name,
        phone: selectedMember.phone,
        team: values.team,
        isActive: true,
        joinedAt: serverTimestamp(),
      });
      
      toast({
        title: 'Usher Added!',
        description: `${selectedMember.name} has been added to Team ${values.team}.`,
      });
      
      handleClose();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Something went wrong.',
        description: error.message || 'Could not add the usher.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Usher</DialogTitle>
          <DialogDescription>
            Select a church member and assign them to an ushering team.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="memberId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Member</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a member to add as an usher" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableMembers.length > 0 ? (
                        availableMembers.map(member => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.name}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="p-4 text-center text-sm text-muted-foreground">No available members found.</div>
                      )}
                    </SelectContent>
                   </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="team"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assign to Team</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a team" />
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
              <Button type="submit" disabled={isSubmitting || availableMembers.length === 0}>
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="mr-2 h-4 w-4" />
                )}
                Add Usher
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
