'use client';

import React, { useEffect, useRef, useMemo } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, doc, updateDoc, orderBy, query } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Check, Bot, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatMessageDate } from '@/lib/date-utils';
import { ChatMessageSkeleton } from '@/components/chat-message-skeleton';
import { EmptyChatState } from '@/components/empty-chat-state';
import { useChatAnalytics } from '@/hooks/use-chat-analytics';
import { useChatPerformance } from '@/hooks/use-chat-performance';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: any;
}

interface ChatMessageAreaProps {
  chat: { id: string, read: boolean } | null;
  isLoading: boolean;
}

export function ChatMessageArea({ chat, isLoading: isChatLoading }: ChatMessageAreaProps) {
  const firestore = useFirestore();
  const { trackChatMarkedRead, trackChatError } = useChatAnalytics();
  
  // Memoize the query to prevent re-renders
  const messagesQuery = useMemo(() => {
    if (!firestore || !chat) return null;
    return query(collection(firestore, 'chats', chat.id, 'messages'), orderBy('timestamp', 'asc'));
  }, [firestore, chat]);

  const { data: messages, isLoading: areMessagesLoading, error: messagesError } = useCollection<Message>(messagesQuery);
  const { trackMessageLoadTime } = useChatPerformance(chat?.id || '');

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if(messages && messages.length > 0) {
        trackMessageLoadTime(Date.now(), messages.length);
    }
  }, [messages, trackMessageLoadTime]);
  
  useEffect(() => {
    // Scroll to bottom when messages load
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight });
    }
  }, [messages, isChatLoading]);

  useEffect(() => {
    if (chat && !chat.read) {
        handleMarkAsRead();
    }
  }, [chat])

  if(messagesError) {
    trackChatError(chat?.id || 'unknown', messagesError.message);
  }

  const handleMarkAsRead = async () => {
    if (!firestore || !chat || chat.read) return;
    const chatRef = doc(firestore, 'chats', chat.id);
    try {
      await updateDoc(chatRef, { read: true });
      trackChatMarkedRead(chat.id);
    } catch (err: any) {
      trackChatError(chat.id, err.message);
      console.error('Failed to mark chat as read:', err);
    }
  };

  const isLoading = isChatLoading || areMessagesLoading;

  return (
    <Card 
      className="h-full flex flex-col shadow-md bg-cover bg-center border-white/20 relative"
      style={{ backgroundImage: "url('https://i.postimg.cc/k46zSKcC/Screenshot-710.png')" }}
    >
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" />
      <div className="relative h-full flex flex-col">
        {chat && !chat.read && (
            <div className="p-4 border-b border-white/10 flex justify-end">
              <Button size="sm" onClick={handleMarkAsRead}>
                  <Check className="mr-2 h-4 w-4" />
                  Mark as Read
              </Button>
            </div>
          )}
        <CardContent className="flex-grow overflow-hidden p-0">
          <ScrollArea className="h-full" viewportRef={scrollAreaRef}>
            <div className="p-6 space-y-6">
              {isLoading && <ChatMessageSkeleton count={5} />}

              {!isLoading && messages && messages.length > 0 && messages.map((message) => (
                <div
                  key={message.id}
                  className={cn('flex items-start gap-3', message.sender === 'user' ? 'justify-end' : 'justify-start')}
                >
                  {message.sender === 'ai' && (
                    <div className="flex-shrink-0 h-9 w-9 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                      <Bot className="h-5 w-5" />
                    </div>
                  )}
                  
                  <div className={cn(
                    "flex flex-col",
                    message.sender === 'user' ? 'items-end' : 'items-start'
                  )}>
                    <div className={cn(
                      'max-w-lg rounded-xl p-3 text-sm',
                      message.sender === 'user'
                        ? 'bg-blue-100 dark:bg-blue-900/60'
                        : 'bg-slate-100/10 dark:bg-slate-800/80'
                    )}>
                      <p className="whitespace-pre-wrap">{message.text}</p>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatMessageDate(message.timestamp)}
                    </p>
                  </div>
                  
                  {message.sender === 'user' && (
                    <div className="flex-shrink-0 h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                      <User className="h-5 w-5" />
                    </div>
                  )}
                </div>
              ))}

              {!isLoading && (!chat || !messages || messages.length === 0) && (
                <EmptyChatState 
                  title={chat ? "No messages found" : "Select a conversation"}
                  description={chat ? "This conversation is empty." : "Choose a conversation from the list to see its details."}
                />
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </div>
    </Card>
  );
}
