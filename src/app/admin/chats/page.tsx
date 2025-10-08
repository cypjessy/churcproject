'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { ChatList } from '@/components/admin/chats/chat-list';
import { ChatMessageArea } from '@/components/admin/chats/chat-message-area';
import { useAdmin } from '@/contexts/admin-context';
import { useChatAnalytics } from '@/hooks/use-chat-analytics';

export default function ChatsPage() {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const { chats, isLoading } = useAdmin();
  const { trackChatView } = useChatAnalytics();

  const selectedChat = useMemo(() => {
    if (!selectedChatId || !chats) return null;
    return chats.find(c => c.id === selectedChatId) || null;
  }, [selectedChatId, chats]);
  
  // Effect to select the first chat in the list when the page loads
  useEffect(() => {
    if (!selectedChatId && chats && chats.length > 0) {
      const firstChatId = chats[0].id;
      setSelectedChatId(firstChatId);
    }
  }, [chats, selectedChatId]);


  const handleSelectChat = (chatId: string) => {
    const chat = chats?.find(c => c.id === chatId);
    if(chat) {
        setSelectedChatId(chatId);
        trackChatView(chatId, chat.messages?.length || 0);
    }
  };

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col">
      <div className="flex-shrink-0 mb-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          AI Assistant Inbox
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Review and manage user conversations with the AI chat assistant.
        </p>
      </div>

      <div className="flex-grow grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 h-full overflow-hidden">
        {/* Chat List */}
        <div className="md:col-span-1 lg:col-span-1 h-full">
            <ChatList
                selectedChatId={selectedChatId}
                onSelectChat={handleSelectChat}
            />
        </div>
        
        {/* Message Area */}
        <div className="md:col-span-2 lg:col-span-3 h-full">
            <ChatMessageArea
                chat={selectedChat}
                isLoading={isLoading && !selectedChat}
            />
        </div>
      </div>
    </div>
  );
}
