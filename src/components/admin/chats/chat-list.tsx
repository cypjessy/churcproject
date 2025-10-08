
'use client';

import { useAdmin } from '@/contexts/admin-context';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatMessageDate } from '@/lib/date-utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Bot } from 'lucide-react';

interface ChatListProps {
  selectedChatId: string | null;
  onSelectChat: (chatId: string) => void;
}

export function ChatList({ selectedChatId, onSelectChat }: ChatListProps) {
  const { chats, isLoading } = useAdmin();

  return (
    <Card className="h-full flex flex-col shadow-md bg-white/10 backdrop-blur-lg border border-white/20">
      <CardHeader>
        <h2 className="text-lg font-semibold">Conversations</h2>
      </CardHeader>
      <CardContent className="p-0 flex-grow overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-2 space-y-1">
            {isLoading && (
              <div className="p-2 space-y-3">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {!isLoading && chats && chats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => onSelectChat(chat.id)}
                className={cn(
                  'w-full text-left p-3 rounded-lg flex items-start space-x-3 transition-colors',
                  selectedChatId === chat.id
                    ? 'bg-blue-100 dark:bg-blue-900/40'
                    : 'hover:bg-slate-100/10 dark:hover:bg-slate-800/50'
                )}
              >
                <div className="relative flex-shrink-0">
                    <div className="p-2 bg-slate-200 dark:bg-slate-700 rounded-full">
                        <Bot className="h-5 w-5" />
                    </div>
                    {/* Unread indicator */}
                    {chat.read === false && (
                        <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-blue-500 ring-2 ring-white dark:ring-slate-800" />
                    )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-semibold truncate">
                      Chat Session
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex-shrink-0">
                      {formatMessageDate(chat.startTime)}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 truncate">
                    {chat.firstMessage || 'No initial message'}
                  </p>
                </div>
              </button>
            ))}
             {!isLoading && (!chats || chats.length === 0) && (
                <div className="p-4">
                    <Alert>
                        <AlertDescription>No chat sessions found.</AlertDescription>
                    </Alert>
                </div>
             )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
