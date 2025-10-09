'use client';

import { useState, useRef, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MessageSquare, X, Bot, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { MinistryChatInput, MinistryChatOutput } from '@/ai/flows/gemini-chat-flow';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const getFallbackResponse = (userMessage: string): string => {
  const lowerMessage = userMessage.toLowerCase();
  
  if (lowerMessage.includes('pray') || lowerMessage.includes('prayer')) {
    return "Of course. I am here to stand with you in prayer. Philippians 4:6-7 encourages us, 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.' Our prayer team will be lifting you up.";
  }
  
  if (lowerMessage.includes('service') || lowerMessage.includes('time') || lowerMessage.includes('location')) {
    return `Our main worship services are on Sunday at 8:00 AM & 10:30 AM, and our mid-week Bible Study is on Wednesday at 6:00 PM. We are located in Nakuru, Kenya. We would be honored to have you join us!`;
  }
  
  if (lowerMessage.includes('counseling') || lowerMessage.includes('help') || lowerMessage.includes('advice')) {
    return "I am here for you for spiritual encouragement. For deeper personal or family matters, Pastor Mark Keitany and our pastoral team offer biblical counseling. Please contact the church office at hello@modchurch.org to schedule a time. You are not alone in this.";
  }
  
  return "Thank you for your message. I am here to assist you with spiritual questions or information about our ministry. How can I help you today?";
};

async function getGeminiAIResponse(userMessage: string): Promise<string> {
    try {
        const payload: MinistryChatInput = { message: userMessage };
        const response = await fetch('/api/ai/gemini-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            console.error('AI API Error:', {
              status: response.status,
              statusText: response.statusText,
              body: await response.text(),
            });
            return getFallbackResponse(userMessage);
        }

        const data: MinistryChatOutput = await response.json();
        
        if (data.response && typeof data.response === 'string') {
            return data.response;
        }
        
        return getFallbackResponse(userMessage);

    } catch (error) {
        console.error('Chat API Network Error:', error);
        return getFallbackResponse(userMessage);
    }
}


export function MinistryChatBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
        // Use timeout to ensure the DOM has updated with the new message
        setTimeout(() => {
            const viewport = scrollAreaRef.current?.querySelector('[data-radix-scroll-area-viewport]');
            if (viewport) {
                viewport.scrollTop = viewport.scrollHeight;
            }
        }, 0);
    }
  };

  useEffect(() => {
    if (isOpen) {
        // Add an initial greeting message if the chat is empty
        if (messages.length === 0) {
             setMessages([{ role: 'assistant', content: "Praise God! I'm your ministry assistant, here to help you with any questions you have. How can I serve you today?" }]);
        }
        scrollToBottom();
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: inputValue };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    const aiResponse = await getGeminiAIResponse(userMessage.content);

    const assistantMessage: Message = { role: 'assistant', content: aiResponse };
    setMessages((prev) => [...prev, assistantMessage]);
    setIsLoading(false);
  };
  
  return (
    <>
      {/* Chat Bubble Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Button
                size="icon"
                className="rounded-full w-16 h-16 bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-transform hover:scale-110"
                onClick={() => setIsOpen(true)}
                aria-label="Open Chat"
              >
                <MessageSquare className="h-8 w-8" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed bottom-6 right-6 sm:bottom-24 sm:right-6 w-[calc(100%-3rem)] max-w-sm h-[70vh] max-h-[600px] z-50"
          >
            <div className="h-full w-full bg-slate-900/80 backdrop-blur-lg border border-primary/30 rounded-2xl shadow-2xl flex flex-col">
              {/* Header */}
              <header className="flex items-center justify-between p-4 border-b border-primary/20 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarFallback className="bg-primary/20 text-primary">
                        <Bot className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                    <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-slate-900" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Ministry Assistant</h3>
                    <p className="text-xs text-green-400">Online</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} aria-label="Close Chat">
                  <X className="h-5 w-5 text-slate-300" />
                </Button>
              </header>

              {/* Messages Area */}
              <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
                <div className="space-y-6">
                  {messages.map((message, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={cn(
                        'flex items-end gap-3',
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      )}
                    >
                      {message.role === 'assistant' && (
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="bg-primary/20 text-primary">
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <div
                        className={cn(
                          'max-w-[80%] rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap',
                           message.role === 'user'
                            ? 'bg-primary text-primary-foreground rounded-br-none'
                            : 'bg-slate-800 text-slate-200 rounded-bl-none'
                        )}
                      >
                        {message.content}
                      </div>
                       {message.role === 'user' && (
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="bg-slate-700">
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </motion.div>
                  ))}
                  {isLoading && (
                     <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-end gap-3 justify-start"
                    >
                      <Avatar className="h-7 w-7">
                        <AvatarFallback className="bg-primary/20 text-primary">
                           <Bot className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="bg-slate-800 rounded-2xl rounded-bl-none px-4 py-3">
                          <Loader2 className="h-5 w-5 text-slate-400 animate-spin" />
                      </div>
                    </motion.div>
                  )}
                </div>
              </ScrollArea>
              
              {/* Input Form */}
              <footer className="p-4 border-t border-primary/20 flex-shrink-0">
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <Input
                    type="text"
                    placeholder="Ask a question..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="flex-grow bg-slate-800 border-slate-700"
                    autoComplete="off"
                    disabled={isLoading}
                  />
                  <Button type="submit" size="icon" disabled={isLoading || !inputValue.trim()}>
                    <Send className="h-5 w-5" />
                  </Button>
                </form>
              </footer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
