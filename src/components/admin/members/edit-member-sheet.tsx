
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from '@/hooks/use-toast';
import { Loader2, Edit, User, Mail, Phone, Briefcase } from 'lucide-react';
import type { DocumentData } from 'firebase/firestore';
import { useAdmin } from '@/contexts/admin-context';

const memberEditSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().email('Please enter a valid email.'),
  phone: z.string().min(1, 'Phone number is required.'),
  occupation: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']),
  category: z.enum(['kid', 'youth', 'parent']),
  attendanceType: z.enum(['online', 'physical']),
});

type MemberEditFormValues = z.infer<typeof memberEditSchema>;

interface EditMemberSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  member: DocumentData | null;
}

export function EditMemberSheet({ isOpen, onOpenChange, member }: EditMemberSheetProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { refetchMembers } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<MemberEditFormValues>({
    resolver: zodResolver(memberEditSchema),
  });

  useEffect(() => {
    if (member) {
      form.reset({
        name: member.name || '',
        email: member.email || '',
        phone: member.phone || '',
        occupation: member.occupation || '',
        gender: member.gender || 'male',
        category: member.category || 'parent',
        attendanceType: member.attendanceType || 'physical',
      });
    }
  }, [member, form]);

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const onSubmit = async (values: MemberEditFormValues) => {
    if (!firestore || !member) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not update member.' });
      return;
    }

    setIsSubmitting(true);
    const memberRef = doc(firestore, 'members', member.id);

    try {
      await updateDoc(memberRef, {
        ...values,
        updatedAt: serverTimestamp(),
      });
      
      toast({
        title: 'Member Updated!',
        description: `${values.name}'s details have been successfully updated.`,
      });
      
      refetchMembers();
      handleClose();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message || 'Could not save changes.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit Member Details</SheetTitle>
          <SheetDescription>
            Update the information for {member?.name || 'this member'}. Click save when you're done.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-6 overflow-y-auto max-h-[calc(100vh-12rem)] pr-4">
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
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="email" placeholder="member@example.com" {...field} className="pl-9" />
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
                      <Input placeholder="+254 7XX XXX XXX" {...field} className="pl-9" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="occupation"
              render={({ field }) => (
                  <FormItem>
                      <FormLabel>Occupation (Optional)</FormLabel>
                      <FormControl>
                          <div className="relative">
                          <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="e.g., Teacher, Engineer" {...field} className="pl-9" />
                          </div>
                      </FormControl>
                      <FormMessage />
                  </FormItem>
              )}
            />
             <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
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
                    <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="parent">Parent/Adult</SelectItem>
                            <SelectItem value="youth">Youth</SelectItem>
                            <SelectItem value="kid">Kid</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
            <FormField
              control={form.control}
              name="attendanceType"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Primary Attendance</FormLabel>
                  <FormControl>
                    <RadioGroup onValueChange={field.onChange} value={field.value} className="flex space-x-4">
                      <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="physical" /></FormControl><FormLabel className="font-normal">Physical</FormLabel></FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="online" /></FormControl><FormLabel className="font-normal">Online</FormLabel></FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <SheetFooter className="pt-4 gap-2 absolute bottom-0 right-0 p-6 bg-background w-full">
              <Button variant="outline" type="button" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Edit className="mr-2 h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
