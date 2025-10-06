
'use client';

import { useEffect, useRef } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp, doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Bot, User } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useChatAnalytics } from '@/hooks/use-chat-analytics';
import { useChatPerformance } from '@/hooks/use-chat-performance';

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
  const { trackChatView, trackChatMarkedRead, trackChatError } = useChatAnalytics();
  const { trackMessageLoadTime } = useChatPerformance(chatId);
  const loadStartTimeRef = useRef<number | null>(null);

  // Mark chat as read and track the event
  useEffect(() => {
    if (firestore && chatId) {
      const chatRef = doc(firestore, 'chats', chatId);
      updateDocumentNonBlocking(chatRef, { read: true });
      trackChatMarkedRead(chatId);
    }
  }, [firestore, chatId, trackChatMarkedRead]);

  const messagesQuery = useMemoFirebase(() => {
    if (!firestore || !chatId) return null;
    loadStartTimeRef.current = Date.now();
    return query(collection(firestore, 'chats', chatId, 'messages'), orderBy('timestamp', 'asc'));
  }, [firestore, chatId]);

  const { data: messages, isLoading, error } = useCollection<Message>(messagesQuery);

  // Track chat view and performance once messages are loaded
  useEffect(() => {
    if (!isLoading && messages && loadStartTimeRef.current) {
      trackMessageLoadTime(loadStartTimeRef.current, messages.length);
      trackChatView(chatId, messages.length);
      loadStartTimeRef.current = null; // Reset after tracking
    }
  }, [messages, isLoading, chatId, trackChatView, trackMessageLoadTime]);

  // Track errors
  useEffect(() => {
    if (error) {
      trackChatError(chatId, error.message);
    }
  }, [error, chatId, trackChatError]);


  const formatDate = (timestamp: Timestamp | null) => {
    if (!timestamp) return '';
    return new Date(timestamp.seconds * 1000).toLocaleString();
  };

  const cardClassName = "bg-slate-900/50 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg";

  return (
    <Card className={cardClassName}>
      <CardHeader>
        <CardTitle>Conversation Details</CardTitle>
        <CardDescription>Reviewing chat session: {chatId}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {isLoading && (
            <>
              <Skeleton className="h-16 w-3/4 bg-slate-800" />
              <Skeleton className="h-16 w-3/4 ml-auto bg-slate-800" />
              <Skeleton className="h-24 w-3/4 bg-slate-800" />
            </>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error Loading Chat</AlertTitle>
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
              <div className="flex flex-col max-w-lg">
                <div
                  className={cn(
                    'rounded-xl p-3 text-sm',
                    message.sender === 'user'
                      ? 'bg-blue-900/70 text-gray-200'
                      : 'bg-slate-800/80 text-gray-200'
                  )}
                >
                  <p>{message.text}</p>
                </div>
                <p className={cn('text-xs text-gray-400 mt-1', message.sender === 'user' ? 'text-right' : 'text-left')}>
                  {formatDate(message.timestamp)}
                </p>
              </div>
              {message.sender === 'user' && (
                <div className="bg-slate-700 text-gray-300 rounded-full p-2 self-start">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
          ))}

          {messages && messages.length === 0 && !isLoading && (
             <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <p className="text-gray-400">No messages found in this conversation.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
