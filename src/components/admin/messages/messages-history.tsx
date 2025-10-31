
'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Calendar, Users, Briefcase, Home, TowerControl } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function MessagesHistory() {
  const { messages, isLoading, departments, homeChurches, members } = useAdmin();
  const [activeTab, setActiveTab] = useState('all');

  const getRecipientLabel = (recipient: string) => {
    if (recipient === 'all') {
      return { label: 'All Members', icon: TowerControl };
    }
    if (recipient.startsWith('department:')) {
      const deptId = recipient.split(':')[1];
      const department = departments.find(d => d.id === deptId);
      return { label: department ? `${department.name} Dept.` : 'Unknown Dept.', icon: Briefcase };
    }
    if (recipient.startsWith('homechurch:')) {
        const hcId = recipient.split(':')[1];
        const homeChurch = homeChurches.find(hc => hc.id === hcId);
        return { label: homeChurch ? homeChurch.groupName : 'Unknown Group', icon: Home };
    }
    if (recipient.startsWith('member:')) {
      const memberId = recipient.split(':')[1];
      const member = members.find(m => m.id === memberId);
      return { label: member ? member.name : 'Individual', icon: Users };
    }
     if (recipient.startsWith('+')) {
      return { label: recipient, icon: Users };
    }
    return { label: recipient, icon: Users };
  };

  const filteredMessages = useMemo(() => {
    if (!messages) return [];
    switch (activeTab) {
      case 'broadcast':
        return messages.filter(msg => msg.recipients.includes('all'));
      case 'departments':
        return messages.filter(msg => msg.recipients.some(r => r.startsWith('department:')));
      case 'homechurches':
        return messages.filter(msg => msg.recipients.some(r => r.startsWith('homechurch:')));
      case 'individuals':
        return messages.filter(msg => msg.recipients.some(r => r.startsWith('member:') || r.startsWith('+')));
      case 'all':
      default:
        return messages;
    }
  }, [messages, activeTab]);

  const renderMessageList = (messageList: any[]) => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      );
    }
    if (messageList && messageList.length > 0) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {messageList.map((msg) => {
            return (
              <Card key={msg.id} className="bg-background flex flex-col">
                <CardContent className="p-4 flex-grow">
                  <div className="flex justify-between items-start mb-3">
                    <p className="text-muted-foreground italic text-sm">"{msg.message}"</p>
                    <Badge variant={msg.status === 'Sent' ? 'default' : 'destructive'} className="capitalize shrink-0">{msg.status}</Badge>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap border-t border-border pt-3">
                    <span className="text-xs font-semibold text-muted-foreground">To:</span>
                    {msg.recipients.map((r: string, i: number) => {
                      const { label, icon: RecipientIcon } = getRecipientLabel(r);
                      return (
                        <Badge key={i} variant="secondary" className="gap-1.5 pl-1.5">
                          <RecipientIcon className="h-3 w-3" />
                          {label}
                        </Badge>
                      )
                    })}
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0 text-xs text-muted-foreground flex justify-end items-center gap-2 mt-auto">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDetailedDate(msg.sentAt)}</span>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )
    }
    return (
      <div className="text-muted-foreground text-center py-10 flex flex-col items-center gap-4">
        <MessageSquare className="h-12 w-12" />
        <p>No messages found for this category.</p>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Message History</CardTitle>
        <CardDescription>A log of all bulk messages sent from this panel, organized by recipient type.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-5 mb-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="broadcast">Broadcast</TabsTrigger>
            <TabsTrigger value="departments">Departments</TabsTrigger>
            <TabsTrigger value="homechurches">Home Churches</TabsTrigger>
            <TabsTrigger value="individuals">Individuals</TabsTrigger>
          </TabsList>
          <TabsContent value={activeTab}>
            {renderMessageList(filteredMessages)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
