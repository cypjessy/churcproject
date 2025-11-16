
'use client';

import React, { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAdmin } from '@/contexts/admin-context';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Send, MessageSquare } from 'lucide-react';
import { MultiSelect } from '@/components/ui/multi-select-v2';
import { sendSms } from '@/ai/flows/send-sms-flow';

const messageSchema = z.object({
  recipients: z.array(z.string()).min(1, 'Please select at least one recipient.'),
  message: z.string().min(1, 'Message cannot be empty.').max(160, 'Message cannot exceed 160 characters.'),
});

type MessageFormValues = z.infer<typeof messageSchema>;

interface ComposeMessageDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ComposeMessageDialog({ isOpen, onOpenChange }: ComposeMessageDialogProps) {
  const { members, departments, homeChurches, isLoading } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const recipientOptions = useMemo(() => {
    if (isLoading) return [];
    
    const departmentOptions = departments.map(dep => ({
        value: `department:${dep.id}`,
        label: `${dep.name} Department`,
        group: 'Departments',
    }));
    
    const homeChurchOptions = homeChurches.map(hc => ({
        value: `homechurch:${hc.id}`,
        label: hc.groupName,
        group: 'Home Churches',
    }));

    const memberOptions = members.map(mem => ({
        value: `member:${mem.id}`,
        label: mem.name,
        group: 'Individuals',
    }));

    return [
        { value: 'all', label: 'All Members', group: 'Broadcast' },
        ...departmentOptions,
        ...homeChurchOptions,
        ...memberOptions,
    ];

  }, [members, departments, homeChurches, isLoading]);

  const form = useForm<MessageFormValues>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      recipients: [],
      message: '',
    },
  });

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  }

  const onSubmit = async (values: MessageFormValues) => {
    setIsSubmitting(true);
    try {
        const result = await sendSms(values);
        if (result.success) {
            toast({ title: "Messages Sent", description: "Your message has been successfully queued for sending." });
            handleClose();
        } else {
            throw new Error(result.error || "An unknown error occurred.");
        }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Failed to Send Messages',
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const messageLength = form.watch('message')?.length || 0;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent>
            <DialogHeader>
              <DialogTitle>Compose Message</DialogTitle>
              <DialogDescription>Select recipients and write your message below.</DialogDescription>
            </DialogHeader>
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="space-y-6 py-4">
                        <FormField
                            control={form.control}
                            name="recipients"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Recipients</FormLabel>
                                    <MultiSelect
                                        options={recipientOptions}
                                        selected={field.value}
                                        onChange={field.onChange}
                                        placeholder="Select recipients..."
                                        className="w-full"
                                        disabled={isLoading}
                                    />
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="message"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Message</FormLabel>
                                    <FormControl>
                                    <div className="relative">
                                        <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                        <Textarea placeholder="Type your message here..." {...field} className="pl-9 min-h-[120px]" />
                                    </div>
                                    </FormControl>
                                     <div className="text-right text-sm text-muted-foreground">
                                        {messageLength} / 160
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting || isLoading}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                               <>
                                    <Send className="mr-2 h-4 w-4" />
                                    Send Message
                               </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </Form>
        </DialogContent>
    </Dialog>
  );
}
