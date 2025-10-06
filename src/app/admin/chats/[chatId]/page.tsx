
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp, doc, where, limit } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useParams, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { formatMessageDate, formatDetailedDate } from '@/lib/date-utils';
import { Bot, User, ArrowLeft, Copy, Check, RefreshCw, AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { useChatAnalytics } from '@/hooks/use-chat-analytics';
import { useChatPerformance } from '@/hooks/use-chat-performance';
import { ChatMessageSkeleton } from '@/components/chat-message-skeleton';
import { EmptyChatState } from '@/components/empty-chat-state';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Timestamp;
  metadata?: {
    responseTime?: number;
    tokensUsed?: number;
  };
}

interface ChatMetadata {
  id: string;
  startTime: Timestamp;
  firstMessage: string;
  read: boolean;
  messageCount?: number;
  lastActivity?: Timestamp;
}

export default function ChatDetailsPage() {
  const firestore = useFirestore();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const chatId = params.chatId as string;
  
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [loadStartTime, setLoadStartTime] = useState(Date.now());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { trackChatView, trackChatMarkedRead, trackChatError } = useChatAnalytics();
  const { trackMessageLoadTime } = useChatPerformance(chatId);

  // Mark chat as read when viewed
  useEffect(() => {
    if (firestore && chatId) {
      const chatRef = doc(firestore, 'chats', chatId);
      updateDocumentNonBlocking(chatRef, { 
        read: true,
      });
      trackChatMarkedRead(chatId);
    }
  }, [firestore, chatId, trackChatMarkedRead]);

  // Queries
  const messagesQuery = useMemoFirebase(() => {
    if (!firestore || !chatId) return null;
    return query(
      collection(firestore, 'chats', chatId, 'messages'), 
      orderBy('timestamp', 'asc'),
      limit(500) // Limit to prevent excessive data loading
    );
  }, [firestore, chatId]);

  const chatMetadataQuery = useMemoFirebase(() => {
    if (!firestore || !chatId) return null;
    return doc(firestore, 'chats', chatId);
  }, [firestore, chatId]);

  // Data fetching
  const { 
    data: messages, 
    isLoading: isLoadingMessages, 
    error: messagesError 
  } = useCollection<Message>(messagesQuery);
  
  const { 
      data: chatMetadata, 
      isLoading: isLoadingMetadata 
  } = useCollection<ChatMetadata>(
      useMemoFirebase(() => 
          !firestore || !chatId 
          ? null 
          : query(collection(firestore, "chats"), where("__name__", "==", chatId)), [firestore, chatId])
  );


  // Track analytics when messages are loaded
  useEffect(() => {
    if (messages && !isLoadingMessages) {
      trackChatView(chatId, messages.length);
      trackMessageLoadTime(loadStartTime, messages.length);
    }
  }, [messages, isLoadingMessages, chatId, trackChatView, trackMessageLoadTime, loadStartTime]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Track errors
  useEffect(() => {
    if (messagesError) {
      trackChatError(chatId, messagesError.message);
    }
  }, [messagesError, chatId, trackChatError]);

  // Memoized computed values
  const chatInfo = useMemo(() => {
    if (!chatMetadata?.[0]) return null;
    return chatMetadata[0];
  }, [chatMetadata]);

  const messageCount = messages?.length || 0;
  const hasMessages = messageCount > 0;

  // Event handlers
  const handleCopyMessage = async (text: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(messageId);
      
      toast({
        title: 'Message copied!',
        description: 'Message text has been copied to clipboard.',
        duration: 2000,
      });

      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      toast({
        title: 'Copy failed',
        description: 'Please manually select and copy the text.',
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  const handleRefresh = () => {
    // This is a placeholder. useCollection needs a refetch mechanism.
    window.location.reload();
    toast({
      title: 'Refreshing messages...',
      description: 'Checking for new messages.',
      duration: 1000,
    });
  };

  const handleBack = () => {
    router.push('/admin');
  };

  // Render functions
  const renderMessage = (message: Message) => {
    const isUser = message.sender === 'user';
    const isCopied = copiedMessageId === message.id;

    return (
      <div
        key={message.id}
        className={cn(
          'flex items-start gap-3 group',
          isUser ? 'justify-end' : 'justify-start'
        )}
      >
        {!isUser && (
          <div className="bg-primary text-primary-foreground rounded-full p-2 self-start flex-shrink-0">
            <Bot className="h-5 w-5" />
          </div>
        )}
        
        <div className={cn('flex flex-col max-w-lg', isUser ? 'items-end' : 'items-start')}>
          <div
            className={cn(
              'rounded-xl p-3 text-sm relative',
              isUser
                ? 'bg-blue-900/70 text-gray-200'
                : 'bg-slate-800/80 text-gray-200'
            )}
          >
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
            
            {/* Copy button that appears on hover */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      'absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity',
                      isUser ? 'text-blue-300' : 'text-slate-300'
                    )}
                    onClick={() => handleCopyMessage(message.text, message.id)}
                  >
                    {isCopied ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Copy message</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          
           <p className={cn('text-xs text-gray-400 mt-1', isUser ? 'text-right' : 'text-left')}>
                {formatMessageDate(message.timestamp)}
            </p>
        </div>
        
        {isUser && (
          <div className="bg-slate-700 text-gray-300 rounded-full p-2 self-start flex-shrink-0">
            <User className="h-5 w-5" />
          </div>
        )}
      </div>
    );
  };

  const renderHeader = () => {
    if (isLoadingMetadata) {
      return (
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={handleBack} className="flex-shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <CardTitle>Conversation Details</CardTitle>
            <CardDescription>
              {chatInfo ? (
                <>
                  Started {formatDetailedDate(chatInfo.startTime)}
                  {messageCount > 0 && ` • ${messageCount} message${messageCount === 1 ? '' : 's'}`}
                </>
              ) : (
                'Loading conversation details...'
              )}
            </CardDescription>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoadingMessages}
          >
            <RefreshCw className={cn('h-4 w-4 mr-2', isLoadingMessages && 'animate-spin')} />
            Refresh
          </Button>
        </div>
      </div>
    );
  };
  
  const cardClassName = "bg-slate-900/50 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg";


  return (
    <Card className={cardClassName}>
      <CardHeader>
        {renderHeader()}
      </CardHeader>
      
      <CardContent>
        <div className="space-y-6">
          {isLoadingMessages && <ChatMessageSkeleton count={4} />}

          {messagesError && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Failed to load messages</AlertTitle>
              <AlertDescription className="flex flex-col gap-2">
                <span>{messagesError.message}</span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleRefresh}
                  className="self-start"
                >
                  Try Again
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {!isLoadingMessages && !hasMessages && !messagesError && (
            <EmptyChatState
              title="No Messages Found"
              description="This conversation does not contain any messages yet."
              icon="message"
            />
          )}

          {hasMessages && !isLoadingMessages && (
            <div className="space-y-6">
              {messages.map(renderMessage)}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

    