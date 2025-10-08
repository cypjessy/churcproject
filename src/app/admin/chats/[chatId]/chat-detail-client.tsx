
'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChatMessageArea } from '@/components/admin/chats/chat-message-area';
import { useAdmin } from '@/contexts/admin-context';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface ChatDetailClientProps {
  params?: {
    chatId: string;
  };
}

export default function ChatDetailClient({ params: serverParams }: ChatDetailClientProps) {
  const clientParams = useParams();
  const { chats, isLoading } = useAdmin();
  
  const [chatId, setChatId] = useState<string | null>(null);

  useEffect(() => {
    // Use server params if available, otherwise use client params
    const params = serverParams || clientParams;
    
    if (params?.chatId) {
      const id = Array.isArray(params.chatId) ? params.chatId[0] : params.chatId;
      setChatId(id);
    }
  }, [serverParams, clientParams]);

  const selectedChat = useMemo(() => {
    if (!chatId || !chats) return null;
    return chats.find(c => c.id === chatId) || null;
  }, [chatId, chats]);

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col">
      <div className="flex-shrink-0 mb-6">
        <Button asChild variant="ghost" className="mb-4">
          <Link href="/admin/chats">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Conversations
          </Link>
        </Button>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          Conversation Details
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Viewing messages for chat session.
        </p>
      </div>

      <div className="flex-grow h-full overflow-hidden">
        <ChatMessageArea
          chat={selectedChat}
          isLoading={isLoading && !selectedChat}
        />
      </div>
    </div>
  );
}
