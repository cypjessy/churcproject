'use client';

import React from 'react';
import { ChatList } from '@/components/admin/chats/chat-list';

export default function ChatsPage() {

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col">
      <div className="flex-shrink-0 mb-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          AI Assistant Inbox
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Review and manage user conversations with the AI chat assistant. Select a conversation to view its details.
        </p>
      </div>

      <div className="flex-grow h-full overflow-hidden">
        <ChatList />
      </div>
    </div>
  );
}
