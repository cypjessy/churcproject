'use client';

import { useAdmin } from '@/contexts/admin-context';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatMessageDate } from '@/lib/date-utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Bot, ChevronLeft, ChevronRight, Star, Inbox } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { ChatActions } from './chat-actions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { DocumentData } from 'firebase/firestore';

const ROWS_PER_PAGE = 15;

const ChatListItem = ({ chat, selectedChatId }: { chat: any, selectedChatId: string | string[] | undefined }) => (
    <div
      className={cn(
        'w-full text-left p-3 rounded-lg flex items-start space-x-3 transition-colors group',
        selectedChatId === chat.id
          ? 'bg-blue-900/60'
          : 'hover:bg-slate/10 dark:hover:bg-white/10'
      )}
    >
      <Link href={`/admin/chats/${chat.id}`} className="flex-grow flex items-start space-x-3">
          <div className="relative flex-shrink-0">
              <div className={cn(
                  "p-2 rounded-full",
                   chat.isImportant ? "bg-yellow-400/20" : "bg-slate-200 dark:bg-slate-700"
              )}>
                  {chat.isImportant ? (
                      <Star className="h-5 w-5 text-yellow-400" />
                  ) : (
                      <Bot className="h-5 w-5" />
                  )}
              </div>
              {chat.read === false && (
                  <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-blue-500 ring-2 ring-white dark:ring-slate-800" />
              )}
          </div>

          <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center">
              <p className="text-sm font-semibold truncate text-white">
              {chat.firstMessage || 'Chat Session'}
              </p>
          </div>
          <p className="text-xs text-slate-400 flex-shrink-0 mt-1">
              {formatMessageDate(chat.startTime)}
          </p>
          </div>
      </Link>
      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <ChatActions chatIds={[chat.id]} />
      </div>
    </div>
)

const PaginatedChatList = ({ chats, selectedChatId }: { chats: any[], selectedChatId: string | string[] | undefined }) => {
    const [currentPage, setCurrentPage] = useState(1);

    const paginatedChats = useMemo(() => {
        const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
        const endIndex = startIndex + ROWS_PER_PAGE;
        return chats.slice(startIndex, endIndex);
    }, [chats, currentPage]);

    const totalPages = useMemo(() => Math.ceil(chats.length / ROWS_PER_PAGE), [chats]);

    if(chats.length === 0) {
        return (
             <div className="p-4">
                <Alert>
                    <AlertDescription>No conversations in this category.</AlertDescription>
                </Alert>
            </div>
        )
    }

    return (
        <div className="h-full flex flex-col">
            <ScrollArea className="h-full">
                <div className="p-2 space-y-1">
                    {paginatedChats.map(chat => <ChatListItem key={chat.id} chat={chat} selectedChatId={selectedChatId} />)}
                </div>
            </ScrollArea>
             {totalPages > 1 && (
                <CardFooter className="flex items-center justify-between border-t border-white/10 pt-4 bg-transparent px-2 sm:px-4">
                    <span className="text-sm text-slate-400">
                        Page {currentPage} of {totalPages}
                    </span>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                        >
                            <ChevronLeft className="h-4 w-4" />
                            <span className="hidden sm:inline">Previous</span>
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                        >
                            <span className="hidden sm:inline">Next</span>
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </CardFooter>
            )}
        </div>
    )
}


interface ChatListProps {
  chats: DocumentData[];
  isLoading: boolean;
}

export function ChatList({ chats, isLoading }: ChatListProps) {
  const params = useParams();
  const selectedChatId = params.chatId;

  const importantChats = useMemo(() => chats.filter(chat => chat.isImportant), [chats]);

  return (
    <Tabs defaultValue="all" className="h-full flex flex-col">
        <Card 
          className="shadow-md bg-cover bg-center border-white/20 h-full relative"
          style={{ backgroundImage: "url('https://i.postimg.cc/k46zSKcC/Screenshot-710.png')" }}
        >
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" />
          <div className="relative h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between p-4">
                <TabsList className="rounded-full bg-white/10 text-white">
                    <TabsTrigger value="all" className="rounded-full data-[state=active]:bg-blue-600">
                        <Inbox className="mr-2 h-4 w-4" />
                        All Chats
                    </TabsTrigger>
                    <TabsTrigger value="priority" className="rounded-full data-[state=active]:bg-yellow-500">
                        <Star className="mr-2 h-4 w-4" />
                        Priority
                        {importantChats.length > 0 && <span className="ml-2 bg-yellow-400 text-black text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{importantChats.length}</span>}
                    </TabsTrigger>
                </TabsList>
                <ChatActions chatIds={chats.map(c => c.id)} isDeleteAll />
            </CardHeader>
            <CardContent className="p-0 flex-grow overflow-hidden h-[calc(100%-72px)]">
                 <TabsContent value="all" className="m-0 h-full">
                   {isLoading && !chats.length ? (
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
                    ) : (
                        <PaginatedChatList chats={chats} selectedChatId={selectedChatId} />
                    )}
                </TabsContent>
                <TabsContent value="priority" className="m-0 h-full">
                     {isLoading && !importantChats.length ? (
                      <div className="p-2 space-y-3">
                         <Skeleton className="h-10 w-full" />
                         <Skeleton className="h-10 w-full" />
                      </div>
                    ) : (
                        <PaginatedChatList chats={importantChats} selectedChatId={selectedChatId} />
                    )}
                </TabsContent>
            </CardContent>
          </div>
        </Card>
    </Tabs>
  );
}
