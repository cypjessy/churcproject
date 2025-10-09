
'use client';

import React from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, User, MapPin } from 'lucide-react';
import { formatDetailedDate } from '@/lib/date-utils';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ChatsPage() {
  const { chatSessions, isLoading } = useAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Chat Logs
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Review conversations from the ministry assistant chat bubble.
        </p>
      </div>

      <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
        <CardHeader>
            <CardTitle>Recent Conversations</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[70vh]">
            <div className="space-y-6">
              {isLoading ? (
                [...Array(3)].map((_, i) => (
                  <div key={i} className="p-4 rounded-lg bg-slate-800/50 space-y-3">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-8 w-1/2" />
                  </div>
                ))
              ) : chatSessions.length > 0 ? (
                chatSessions.map((chat) => (
                  <div key={chat.id} className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 space-y-4">
                    <div className="flex justify-between items-center text-xs text-slate-400 border-b border-slate-700 pb-2">
                       <div className="flex items-center gap-2">
                          <User className="h-3 w-3" />
                          <span>{chat.userName}</span>
                          {chat.location && (
                            <>
                                <span className="text-slate-600">•</span>
                                <MapPin className="h-3 w-3" />
                                <span>{chat.location}</span>
                            </>
                          )}
                       </div>
                       <span>{formatDetailedDate(chat.createdAt)}</span>
                    </div>

                    <div className="space-y-3">
                      {(chat.messages || []).map((message: any, index: number) => (
                        <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                          {message.role === 'assistant' && (
                             <Avatar className="h-7 w-7 flex-shrink-0">
                              <AvatarFallback className="bg-primary/20 text-primary">
                                <Bot className="h-4 w-4" />
                              </AvatarFallback>
                            </Avatar>
                          )}
                          <div className={`p-3 rounded-lg w-fit max-w-xl ${
                              message.role === 'user'
                                ? 'bg-primary text-primary-foreground rounded-br-none'
                                : 'bg-slate-700/80 text-slate-200 rounded-bl-none'
                            }`}
                          >
                             <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          </div>
                          {message.role === 'user' && (
                             <Avatar className="h-7 w-7 flex-shrink-0">
                                <AvatarFallback className="bg-slate-700">
                                  <User className="h-4 w-4" />
                                </AvatarFallback>
                              </Avatar>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 text-slate-400">
                  No chat sessions have been recorded yet.
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
