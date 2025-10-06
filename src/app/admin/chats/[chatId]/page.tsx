
'use client';

import { useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp, doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Bot, User } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Timestamp;
}

export default function ChatDetailsPage() {
  const firestore = useFirestore();
  const params = useParams();
  const chatId = params.chatId as string;

  useEffect(() => {
    if (firestore && chatId) {
      const chatRef = doc(firestore, 'chats', chatId);
      updateDocumentNonBlocking(chatRef, { read: true });
    }
  }, [firestore, chatId]);

  const messagesQuery = useMemoFirebase(() => {
    if (!firestore || !chatId) return null;
    return query(collection(firestore, 'chats', chatId, 'messages'), orderBy('timestamp', 'asc'));
  }, [firestore, chatId]);

  const { data: messages, isLoading, error } = useCollection<Message>(messagesQuery);

  const formatDate = (timestamp: Timestamp | null) => {
    if (!timestamp) return '';
    return new Date(timestamp.seconds * 1000).toLocaleString();
  };

  return (
    <Card className="bg-card/60 dark:bg-card/30 backdrop-blur-lg border-white/20">
      <CardHeader>
        <CardTitle>Conversation Details</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {isLoading && (
            <>
              <Skeleton className="h-16 w-3/4" />
              <Skeleton className="h-16 w-3/4 ml-auto" />
              <Skeleton className="h-24 w-3/4" />
            </>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error.message}</AlertDescription>
            </Alert>
          )}

          {messages && messages.map((message) => (
            <div
              key={message.id}
              className={cn('flex items-start gap-3', message.sender === 'user' ? 'justify-end' : 'justify-start')}
            >
              {message.sender === 'ai' && (
                <div className="bg-primary text-primary-foreground rounded-full p-2 self-start">
                  <Bot className="h-5 w-5" />
                </div>
              )}
              <div className="flex flex-col">
                <div
                  className={cn(
                    'max-w-md rounded-xl p-3 text-sm',
                    message.sender === 'user'
                      ? 'bg-blue-100 dark:bg-blue-900 text-gray-800 dark:text-gray-200'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                  )}
                >
                  <p>{message.text}</p>
                </div>
                <p className={cn('text-xs text-gray-500 mt-1', message.sender === 'user' ? 'text-right' : 'text-left')}>
                  {formatDate(message.timestamp)}
                </p>
              </div>
              {message.sender === 'user' && (
                <div className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full p-2 self-start">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
          ))}

          {messages && messages.length === 0 && !isLoading && (
             <div className="text-center py-10">
                <p className="text-gray-500">No messages found in this conversation.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
