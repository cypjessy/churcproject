'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAdmin } from '@/contexts/admin-context';
import { useFirestore } from '@/firebase';
import { collection, addDoc, deleteDoc, doc } from 'firebase/firestore';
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
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";


const addTypeSchema = z.object({
  name: z.string().min(1, 'Type name cannot be empty.'),
});

type AddTypeFormValues = z.infer<typeof addTypeSchema>;

interface ManageGivingTypesDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ManageGivingTypesDialog({ isOpen, onOpenChange }: ManageGivingTypesDialogProps) {
  const { givingTypes } = useAdmin();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AddTypeFormValues>({
    resolver: zodResolver(addTypeSchema),
    defaultValues: { name: '' },
  });

  const onSubmit = async (values: AddTypeFormValues) => {
    if (!firestore) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(firestore, 'givingTypes'), {
        name: values.name,
      });
      toast({ title: 'Success', description: `Giving type "${values.name}" added.` });
      form.reset();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, 'givingTypes', id));
      toast({ title: 'Success', description: 'Giving type removed.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Manage Giving Types</DialogTitle>
          <DialogDescription>Add or remove categories for member contributions.</DialogDescription>
        </DialogHeader>

        <div className="flex-grow overflow-y-auto pr-6 -mr-6 space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground">Existing Types</h3>
          <div className="space-y-2">
            {givingTypes.length > 0 ? (
              givingTypes.map(type => (
                <div key={type.id} className="flex items-center justify-between p-2 rounded-md bg-accent">
                  <span className="font-medium text-accent-foreground">{type.name}</span>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                         <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Delete "{type.name}"?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently remove the giving type. This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(type.id)} className="bg-destructive hover:bg-destructive/90">
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))
            ) : (
              <p className="text-sm text-center text-muted-foreground py-4">No custom types added yet.</p>
            )}
          </div>
        </div>
        
        <div className="flex-shrink-0 pt-4 border-t">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Add New Type</h3>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center gap-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="flex-grow">
                      <FormControl>
                        <Input placeholder="e.g., Building Fund" {...field} />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isSubmitting} size="icon">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                </Button>
              </form>
            </Form>
        </div>

        <DialogFooter className="pt-4 flex-shrink-0">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}