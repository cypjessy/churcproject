'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useDoc } from '@/firebase';
import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, Save, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const settingsSchema = z.object({
  churchName: z.string().min(1, 'Church name is required.'),
  leadPastorName: z.string().min(1, 'Lead pastor name is required.'),
  location: z.string().min(1, 'Location is required.'),
  phoneNumber: z.string().min(1, 'Phone number is required.'),
  email: z.string().email('A valid email is required.'),
  paybill: z.string().min(1, 'M-Pesa paybill is required.'),
  oracleTvPaybill: z.string().min(1, 'Oracle TV paybill is required.'),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const settingsRef = firestore ? doc(firestore, 'settings', 'appDetails') : null;
  const { data: settingsData, isLoading: isLoadingSettings } = useDoc<SettingsFormValues>(settingsRef);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      churchName: '',
      leadPastorName: '',
      location: '',
      phoneNumber: '',
      email: '',
      paybill: '',
      oracleTvPaybill: '',
    },
  });

  useEffect(() => {
    if (settingsData) {
      form.reset(settingsData);
    }
  }, [settingsData, form]);

  const onSubmit = async (values: SettingsFormValues) => {
    if (!firestore || !settingsRef) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database not available.' });
      return;
    }
    setIsSubmitting(true);
    try {
      if (settingsData) {
        // Update existing document
        await updateDoc(settingsRef, { ...values, updatedAt: serverTimestamp() });
      } else {
        // Create new document
        await setDoc(settingsRef, { ...values, createdAt: serverTimestamp() });
      }
      toast({ title: 'Settings Saved', description: 'Your changes have been saved successfully.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formFields = [
    { name: 'churchName', label: 'Church Name', placeholder: 'e.g., Mountain of Deliverance' },
    { name: 'leadPastorName', label: 'Lead Pastor Name', placeholder: 'e.g., Dr. Mark Keitany' },
    { name: 'location', label: 'Full Address', placeholder: 'e.g., Nakuru Nairobi Highway opposite Blankets Free Area' },
    { name: 'phoneNumber', label: 'Contact Phone Number', placeholder: '+254 700 123 456' },
    { name: 'email', label: 'Contact Email', placeholder: 'hello@modchurch.org' },
    { name: 'paybill', label: 'General M-Pesa Paybill', placeholder: 'e.g., 843586' },
    { name: 'oracleTvPaybill', label: 'Oracle TV M-Pesa Paybill', placeholder: 'e.g., 171133' },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          Church Settings
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Manage core information for your church website and applications.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>General Information</CardTitle>
          <CardDescription>
            This information is used across the website, including the footer and AI assistant.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingSettings ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {formFields.map(item => (
                    <FormField
                      key={item.name}
                      control={form.control}
                      name={item.name}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{item.label}</FormLabel>
                          <FormControl>
                            <Input placeholder={item.placeholder} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                    ) : (
                      <><Save className="mr-2 h-4 w-4" /> Save Changes</>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
