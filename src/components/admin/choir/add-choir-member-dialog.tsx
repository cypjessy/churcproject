'use client';

import React from 'react';
import { useState } from 'react';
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
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { ChevronsUpDown } from 'lucide-react';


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
  const { members, choirMembers } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [open, setOpen] = React.useState(false);


  const form = useForm<AddChoirMemberFormValues>({
    resolver: zodResolver(addChoirMemberSchema),
  });

  const availableMembers = React.useMemo(() => {
    if (!choirMembers || !members) return [];
    const assignedMemberIds = new Set(choirMembers.map(cm => cm.memberId));
    return members.filter(m => !assignedMemberIds.has(m.id));
  }, [members, choirMembers]);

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
      const memberData = memberSnap.data();

      const choirMembersRef = collection(firestore, 'choirMembers');
      await addDoc(choirMembersRef, {
        memberId: values.memberId,
        name: memberData.name,
        phone: memberData.phone,
        status: memberData.maritalStatus || 'single', // Default or map from member data
        category: memberData.category || 'adult', // Default or map from member data
        isActive: true,
        joinedAt: serverTimestamp(),
      });
      
      toast({
          title: 'Member Added!',
          description: `${memberData.name} has been added to the choir.`,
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
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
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
                <FormItem className="flex flex-col">
                  <FormLabel>Select Member</FormLabel>
                  <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? availableMembers.find(
                                (member) => member.id === field.value
                              )?.name
                            : "Select a member"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                      <Command>
                        <CommandInput placeholder="Search member..." />
                        <CommandList>
                            <CommandEmpty>No members found, or all members are already in the choir.</CommandEmpty>
                            <CommandGroup>
                            {availableMembers.map((member) => (
                                <CommandItem
                                value={member.name}
                                key={member.id}
                                onSelect={() => {
                                    form.setValue("memberId", member.id);
                                    setOpen(false);
                                }}
                                >
                                <Check
                                    className={cn(
                                    "mr-2 h-4 w-4",
                                    member.id === field.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                />
                                {member.name}
                                </CommandItem>
                            ))}
                            </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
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
