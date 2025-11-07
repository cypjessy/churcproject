
'use client';

import React, { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAdmin } from '@/contexts/admin-context';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Send, MessageSquare, Users, Briefcase, Home } from 'lucide-react';
import { MultiSelect } from '@/components/ui/multi-select-v2';
import { sendSms } from '@/ai/flows/send-sms-flow';
import { Skeleton } from '@/components/ui/skeleton';
import { MessagesHistory } from '@/components/admin/messages/messages-history';


const StatCard = ({ title, value, icon: Icon, gradient, isLoading }: { title: string, value: number, icon: React.ElementType, gradient: string, isLoading: boolean }) => {
    if (isLoading) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <Skeleton className="h-24" />
                </CardContent>
            </Card>
        )
    }

    return (
      <Card className="bg-card border-border transition-all duration-200 hover:scale-105 hover:shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {title}
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {value}
              </p>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
};

const messageSchema = z.object({
  recipients: z.array(z.string()).min(1, 'Please select at least one recipient.'),
  message: z.string().min(1, 'Message cannot be empty.').max(160, 'Message cannot exceed 160 characters.'),
});

type MessageFormValues = z.infer<typeof messageSchema>;

export default function MessagesPage() {
  const { members, departments, homeChurches, isLoading, stats } = useAdmin();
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

  const onSubmit = async (values: MessageFormValues) => {
    setIsSubmitting(true);
    try {
        const result = await sendSms(values);
        if (result.success) {
            toast({ title: "Messages Sent", description: "Your message has been successfully queued for sending." });
            form.reset();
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
  
  const statItems = [
    {
        key: 'totalMembers',
        label: 'Total Members',
        icon: Users,
        gradient: 'from-blue-500 to-cyan-500',
        value: stats.totalMembers,
    },
    {
        key: 'departments',
        label: 'Departments',
        icon: Briefcase,
        gradient: 'from-purple-500 to-violet-500',
        value: departments.length,
    },
    {
        key: 'homeChurches',
        label: 'Home Churches',
        icon: Home,
        gradient: 'from-amber-500 to-orange-500',
        value: homeChurches.length,
    }
  ];

  return (
    <div className="space-y-8">
       <div>
        <h1 className="text-3xl font-bold text-foreground">Bulk Messages</h1>
        <p className="text-muted-foreground mt-2">
          Send SMS notifications to members, departments, or specific individuals.
        </p>
      </div>

       <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statItems.map(item => (
            <StatCard 
                key={item.key}
                title={item.label}
                value={item.value}
                icon={item.icon}
                gradient={item.gradient}
                isLoading={isLoading}
            />
        ))}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Compose Message</CardTitle>
          <CardDescription>Select recipients and write your message below.</CardDescription>
        </CardHeader>
         <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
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
                </CardContent>
                <CardFooter>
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
                </CardFooter>
            </form>
        </Form>
      </Card>
      <MessagesHistory />
    </div>
  );
}
