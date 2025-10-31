
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Calendar, Users, Briefcase, Home } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';

export function MessagesHistory() {
  const { messages, isLoading, departments, homeChurches, members } = useAdmin();

  const getRecipientLabel = (recipient: string) => {
    if (recipient === 'all') {
      return { label: 'All Members', icon: Users };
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
      return { label: member ? member.name : 'Individual Member', icon: Users };
    }
    return { label: recipient, icon: Users };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Message History</CardTitle>
        <CardDescription>A log of all bulk messages sent from this panel.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : messages && messages.length > 0 ? (
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {messages.map((msg) => {
              const Icon = getRecipientLabel(msg.recipients[0] || '').icon;
              return(
                <Card key={msg.id} className="bg-background">
                  <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <p className="text-muted-foreground italic text-sm max-w-[80%]">"{msg.message}"</p>
                        <Badge variant={msg.status === 'Sent' ? 'default' : 'destructive'} className="capitalize">{msg.status}</Badge>
                      </div>
                       <div className="flex items-center gap-2 flex-wrap border-t border-border pt-3">
                          <span className="text-xs font-semibold text-muted-foreground">To:</span>
                          {msg.recipients.map((r, i) => {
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
                   <CardFooter className="p-4 pt-0 text-xs text-muted-foreground flex justify-end items-center gap-2">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDetailedDate(msg.sentAt)}</span>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        ) : (
          <div className="text-muted-foreground text-center py-10 flex flex-col items-center gap-4">
            <MessageSquare className="h-12 w-12" />
            <p>No messages have been sent yet.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

