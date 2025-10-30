
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Calendar } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';

export function MessagesHistory() {
  const { messages, isLoading, departments, homeChurches, members } = useAdmin();

  const getRecipientLabel = (recipient: string) => {
    if (recipient === 'all') {
      return 'All Members';
    }
    if (recipient.startsWith('department:')) {
      const deptId = recipient.split(':')[1];
      const department = departments.find(d => d.id === deptId);
      return department ? `${department.name} Dept.` : 'Unknown Dept.';
    }
    if (recipient.startsWith('homechurch:')) {
        const hcId = recipient.split(':')[1];
        const homeChurch = homeChurches.find(hc => hc.id === hcId);
        return homeChurch ? homeChurch.groupName : 'Unknown Group';
    }
    if (recipient.startsWith('member:')) {
      const memberId = recipient.split(':')[1];
      const member = members.find(m => m.id === memberId);
      return member ? member.name : 'Individual Member';
    }
    return recipient;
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
            {messages.map((msg) => (
              <div key={msg.id} className="border p-4 rounded-lg bg-background">
                <div className="flex justify-between items-start">
                    <p className="text-muted-foreground italic text-sm mb-2">"{msg.message}"</p>
                     <div className="text-xs text-muted-foreground flex items-center gap-2 whitespace-nowrap">
                        <Calendar className="h-3 w-3" />
                        {formatDetailedDate(msg.sentAt)}
                    </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap border-t pt-3 mt-3">
                    <span className="text-xs font-semibold text-muted-foreground">To:</span>
                    {msg.recipients.map((r, i) => (
                        <Badge key={i} variant="secondary">{getRecipientLabel(r)}</Badge>
                    ))}
                </div>
              </div>
            ))}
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
