'use client';

import React from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';

export default function LogsPage() {
  const { messages, isLoading, departments, homeChurches, members } = useAdmin();

  const getRecipientLabel = (recipient: string) => {
    if (recipient === 'all') return 'All Members';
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
    // Handle raw phone numbers
    if (recipient.startsWith('+')) {
      return recipient;
    }
    return recipient;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Activity Logs</h1>
        <p className="text-muted-foreground mt-2">
          A history of important system events, such as sent messages.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Message Logs</CardTitle>
          <CardDescription>History of all bulk SMS messages sent from the panel.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
            </div>
          ) : messages && messages.length > 0 ? (
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              {messages.map((msg) => (
                <div key={msg.id} className="border p-4 rounded-lg bg-background space-y-3">
                   <div className="flex justify-between items-start">
                     <div className="flex items-start gap-3">
                         {msg.status === 'Sent' ? (
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                         ) : (
                            <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                         )}
                        <p className="text-muted-foreground italic text-sm">"{msg.message}"</p>
                    </div>
                     <div className="text-xs text-muted-foreground flex items-center gap-2 whitespace-nowrap pl-4">
                        <Calendar className="h-3 w-3" />
                        {formatDetailedDate(msg.sentAt)}
                    </div>
                  </div>
                  <div className="border-t pt-3 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-muted-foreground">To:</span>
                        {msg.recipients.map((r, i) => (
                            <Badge key={i} variant="secondary">{getRecipientLabel(r)}</Badge>
                        ))}
                    </div>
                    {msg.status === 'Failed' && msg.error && (
                         <p className="text-xs text-red-400"><strong>Error:</strong> {msg.error}</p>
                    )}
                     <p className="text-xs text-muted-foreground">Recipients: {msg.recipientCount}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-muted-foreground text-center py-10 flex flex-col items-center gap-4">
              <MessageSquare className="h-12 w-12" />
              <p>No message logs found.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
