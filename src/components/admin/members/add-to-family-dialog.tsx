'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { useAdmin } from '@/contexts/admin-context';
import { collection, writeBatch, doc, serverTimestamp, runTransaction } from 'firebase/firestore';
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
import { Loader2, UserPlus, Users, Briefcase } from 'lucide-react';
import { MemberSelect } from '@/components/admin/departments/member-select';
import { logActivity } from '@/lib/logging';

const familyMemberSchema = z.object({
  primaryMemberId: z.string().min(1, 'Please select the primary member for the family.'),
  name: z.string().min(1, 'New member\'s name is required.'),
  email: z.string().email('Please enter a valid email.').optional().or(z.literal('')),
  phone: z.string().optional(),
  occupation: z.string().optional(),
  relationship: z.string().min(1, 'Relationship is required (e.g., Spouse, Child).'),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required.' }),
  category: z.enum(['kid', 'youth', 'parent'], { required_error: 'Category is required.' }),
});

type FamilyMemberFormValues = z.infer<typeof familyMemberSchema>;

interface AddToFamilyDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function AddToFamilyDialog({ isOpen, onOpenChange }: AddToFamilyDialogProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user: adminUser, members } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FamilyMemberFormValues>({
    resolver: zodResolver(familyMemberSchema),
    defaultValues: { name: '', email: '', phone: '', relationship: '', occupation: '' }
  });

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (values: FamilyMemberFormValues) => {
    if (!firestore || !adminUser) return;

    setIsSubmitting(true);
    try {
      await runTransaction(firestore, async (transaction) => {
        const primaryMemberRef = doc(firestore, 'members', values.primaryMemberId);
        const primaryMemberSnap = await transaction.get(primaryMemberRef);

        if (!primaryMemberSnap.exists()) {
          throw new Error('Primary member not found.');
        }
        
        const primaryMemberData = primaryMemberSnap.data();
        let familyId = primaryMemberData.familyId;
        const batch = writeBatch(firestore);

        // If the primary member is not yet in a family, create one.
        if (!familyId) {
          const familyRef = doc(collection(firestore, 'families'));
          familyId = familyRef.id;

          batch.set(familyRef, {
            familyName: `${primaryMemberData.name.split(' ').pop()} Household`,
            headOfHouseholdId: primaryMemberRef.id,
            primaryPhoneNumber: primaryMemberData.phone,
            createdAt: serverTimestamp(),
          });
          
          batch.update(primaryMemberRef, { familyId: familyId, familyRole: 'head' });
        }

        const newMemberRef = doc(collection(firestore, 'members'));
        batch.set(newMemberRef, {
          name: values.name,
          email: values.email || null,
          phone: values.phone || primaryMemberData.phone,
          occupation: values.occupation || null,
          gender: values.gender,
          category: values.category,
          familyId: familyId,
          familyRole: values.relationship.toLowerCase(),
          attendanceType: primaryMemberData.attendanceType || 'physical',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        
        await batch.commit();

         await logActivity(firestore, {
            type: 'member',
            action: 'create',
            description: `New family member ${values.name} added to ${primaryMemberData.name}'s family.`,
            userId: adminUser.uid,
            details: { newMemberId: newMemberRef.id, familyId: familyId }
         });
      });

      toast({ title: 'Family Member Added!', description: `${values.name} has been successfully added.` });
      handleClose();

    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Save Failed', description: error.message || 'Could not add family member.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Member to Family</DialogTitle>
          <DialogDescription>
            Select a primary member and add a new family member to their household.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="primaryMemberId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Family Member</FormLabel>
                  <MemberSelect
                    availableMembers={members}
                    selectedMemberId={field.value}
                    onMemberSelect={field.onChange}
                    placeholder="Search for an existing member..."
                  />
                  <FormMessage />
                </FormItem>
              )}
            />

            <hr className="my-6 border-border" />

             <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>New Member's Name</FormLabel><FormControl><Input placeholder="e.g., Jane Doe" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <div className="grid grid-cols-2 gap-4">
                 <FormField control={form.control} name="gender" render={({ field }) => (
                    <FormItem><FormLabel>Gender</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="category" render={({ field }) => (
                    <FormItem><FormLabel>Category</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl><SelectContent><SelectItem value="parent">Parent/Adult</SelectItem><SelectItem value="youth">Youth</SelectItem><SelectItem value="kid">Kid</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                )} />
            </div>
            <FormField control={form.control} name="relationship" render={({ field }) => (
                <FormItem><FormLabel>Relationship to Primary</FormLabel><FormControl><Input placeholder="e.g., Spouse, Child, Sibling" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
             <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem><FormLabel>Phone (Optional)</FormLabel><FormControl><Input placeholder="Defaults to primary member's phone" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
             <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>Email (Optional)</FormLabel><FormControl><Input type="email" placeholder="member@example.com" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
             <FormField
                control={form.control}
                name="occupation"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Occupation (Optional)</FormLabel>
                        <FormControl>
                            <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="e.g., Student, Teacher" {...field} className="pl-9" />
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <DialogFooter className="pt-4">
              <Button variant="outline" type="button" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Adding...</>
                ) : (
                  <><Users className="mr-2 h-4 w-4" /> Add to Family</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
