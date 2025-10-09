
'use client';

import { useState, useRef, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MessageSquare, X, Bot, User, Loader2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { doc, collection } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  message: string;
  user_name?: string;
  location?: string;
  chat_session_id?: string;
  action: 'create' | 'update';
}

async function getCodedResponse(payload: ChatRequest): Promise<string> {
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('API Error:', errorData.response);
            return errorData.response || "I'm having a little trouble connecting right now. Please try again in a moment.";
        }

        const data = await response.json();
        return data.response;

    } catch (error) {
        console.error('Chat API Network Error:', error);
        return "It seems I can't connect to the network. Please check your connection or try again later.";
    }
}


export function MinistryChatBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatState, setChatState] = useState<'pre-chat' | 'chatting'>('pre-chat');
  const [userName, setUserName] = useState('');
  const [location, setLocation] = useState('');
  const [chatSessionId, setChatSessionId] = useState<string | null>(null);
  const firestore = useFirestore();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
        setTimeout(() => {
            const viewport = scrollAreaRef.current?.querySelector('[data-radix-scroll-area-viewport]');
            if (viewport) {
                viewport.scrollTop = viewport.scrollHeight;
            }
        }, 0);
    }
  };

  useEffect(() => {
    if (isOpen && chatState === 'chatting') {
        scrollToBottom();
    }
  }, [isOpen, messages, chatState]);

  const handleStartChat = async (e: FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !firestore) return;

    setIsLoading(true);
    // 1. Generate a new session ID client-side
    const newSessionId = doc(collection(firestore, 'id_generator')).id;
    setChatSessionId(newSessionId);

    const welcomeMessageContent = `Welcome, ${userName}! How can I help you today? You can ask about service times, locations, or how to get involved.`;
    
    // 2. Call API to create the chat document
    await getCodedResponse({
      action: 'create',
      chat_session_id: newSessionId,
      message: welcomeMessageContent, // The first message from the assistant
      user_name: userName,
      location: location
    });

    setMessages([{ role: 'assistant', content: welcomeMessageContent }]);
    setChatState('chatting');
    setIsLoading(false);
  };
  
  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading || !chatSessionId) return;

    const userMessage: Message = { role: 'user', content: inputValue };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    const payload: ChatRequest = { 
        action: 'update',
        message: userMessage.content, 
        user_name: userName,
        location: location,
        chat_session_id: chatSessionId,
    };
    const codedResponse = await getCodedResponse(payload);

    const assistantMessage: Message = { role: 'assistant', content: codedResponse };
    setMessages((prev) => [...prev, assistantMessage]);
    setIsLoading(false);
  };
  
  const handleToggleOpen = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      // Reset state when closing
      setChatState('pre-chat');
      setMessages([]);
      setUserName('');
      setLocation('');
      setInputValue('');
      setChatSessionId(null);
    }
  };

  const renderPreChat = () => (
    <div className="flex flex-col justify-center h-full p-6 text-center">
      <Avatar className="h-16 w-16 mx-auto mb-4">
        <AvatarFallback className="bg-primary/20 text-primary">
          <Bot className="h-8 w-8" />
        </AvatarFallback>
      </Avatar>
      <h3 className="font-semibold text-lg text-white mb-2">Welcome!</h3>
      <p className="text-sm text-slate-300 mb-6">Please enter your name and location to start the chat.</p>
      <form onSubmit={handleStartChat} className="space-y-4">
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            type="text"
            placeholder="Your Name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="bg-slate-800 border-slate-700 pl-9"
            autoFocus
            disabled={isLoading}
          />
        </div>
        <div className="relative">
           <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
                type="text"
                placeholder="Your Location (Optional)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="bg-slate-800 border-slate-700 pl-9"
                disabled={isLoading}
            />
        </div>
        <Button type="submit" className="w-full" disabled={!userName.trim() || isLoading}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Start Chat'}
        </Button>
      </form>
    </div>
  );

  const renderChat = () => (
    <>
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
    </>
  );


  return (
    <>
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
                onClick={() => handleToggleOpen(true)}
                aria-label="Open Chat"
              >
                <MessageSquare className="h-8 w-8" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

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
                <Button variant="ghost" size="icon" onClick={() => handleToggleOpen(false)} aria-label="Close Chat">
                  <X className="h-5 w-5 text-slate-300" />
                </Button>
              </header>

              {chatState === 'pre-chat' ? renderPreChat() : renderChat()}
              
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
