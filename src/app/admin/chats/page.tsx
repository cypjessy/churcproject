
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ChevronRight, Bot } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useEffect } from 'react';

interface Chat {
  id: string;
  firstMessage: string;
  startTime: Timestamp;
  read: boolean;
}

export default function ChatsPage() {
  const firestore = useFirestore();

  const chatsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'chats'), orderBy('startTime', 'desc'));
  }, [firestore]);

  const { data: chats, isLoading, error, refetch } = useCollection<Chat>(chatsQuery);

  useEffect(() => {
    const handleFocus = () => {
      refetch();
    };
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [refetch]);

  const cardClassName = "bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl flex flex-col";

  return (
    <Card className={cardClassName}>
      <CardHeader className="flex-shrink-0">
        <CardTitle>AI Assistant Conversations</CardTitle>
        <CardDescription>Review conversations users have had with the AI assistant.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow overflow-hidden flex flex-col">
        <ScrollArea className="flex-grow pr-4 -mr-4">
          <div className="space-y-4">
            {isLoading && (
              [...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-4 rounded-lg bg-slate-800/50">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))
            )}

            {error && (
              <Alert variant="destructive">
                <AlertTitle>Error Loading Chats</AlertTitle>
                <AlertDescription>{error.message}</AlertDescription>
              </Alert>
            )}

            {chats && chats.length === 0 && !isLoading && (
               <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <Bot className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-white">No Conversations Yet</h3>
                <p className="mt-1 text-sm text-gray-400">When users interact with the AI assistant, their chats will appear here.</p>
              </div>
            )}

            {chats && chats.map((chat) => (
              <Link
                key={chat.id}
                href={`/admin/chats/${chat.id}`}
                className={cn(
                    "block p-4 rounded-xl transition-colors",
                    chat.read ? "bg-slate-800/50 hover:bg-slate-800/80" : "bg-primary/20 hover:bg-primary/30 border border-primary/50"
                )}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    {!chat.read && (
                      <Badge className="mb-2 bg-primary text-primary-foreground">New</Badge>
                    )}
                    <p className="text-md font-semibold truncate text-white">
                      {chat.firstMessage}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      Started: {formatDetailedDate(chat.startTime)}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
