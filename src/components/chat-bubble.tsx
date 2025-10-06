
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Send, X, Bot, User, MapPin } from 'lucide-react';
import { conversationalAi } from '@/ai/flows/conversational-ai-flow';
import { cn } from '@/lib/utils';
import { useFirestore } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp } from 'firebase/firestore';
import { Label } from '@/components/ui/label';

type Message = {
  text: string;
  sender: 'user' | 'ai';
};

type ChatStep = 'collectInfo' | 'chatting';

const INITIAL_MESSAGE: Message = {
  text: "I'm Dr. Mark Keitany's assistant. How can I help you today?",
  sender: 'ai',
};

export function ChatBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inactivityTimer = useRef<NodeJS.Timeout>();
  const firestore = useFirestore();

  const [chatStep, setChatStep] = useState<ChatStep>('collectInfo');
  const [userName, setUserName] = useState('');
  const [userLocation, setUserLocation] = useState('');

  const resetState = () => {
    setMessages([]);
    setChatId(null);
    setInput('');
    setUserName('');
    setUserLocation('');
    setChatStep('collectInfo');
  };

  const resetInactivityTimer = () => {
    if (inactivityTimer.current) {
      clearTimeout(inactivityTimer.current);
    }
    inactivityTimer.current = setTimeout(() => {
        // If the chat is closed, reset everything after 2 minutes.
        if (!isOpen) {
            resetState();
        }
    }, 120000); // 2 minutes
  };

  const handleOpenChat = () => {
    setIsOpen(true);
    // If there is no active chat session, start a new one.
    if (!chatId) {
      resetState();
    }
    // Clear any existing timer when the chat is re-opened.
    if (inactivityTimer.current) {
        clearTimeout(inactivityTimer.current);
    }
  };

  const handleCloseChat = () => {
    setIsOpen(false);
    // Start the 2-minute timer to reset the state when the user closes the chat.
    resetInactivityTimer();
  };

  useEffect(() => {
    return () => {
      if (inactivityTimer.current) {
        clearTimeout(inactivityTimer.current);
      }
    };
  }, []);


  const saveMessage = (message: Message, currentChatId: string) => {
    if (!firestore || !currentChatId) return;
    const messagesColRef = collection(firestore, 'chats', currentChatId, 'messages');
    addDocumentNonBlocking(messagesColRef, {
      ...message,
      timestamp: serverTimestamp(),
    });
  };

  const handleStartChat = async () => {
    if (!userName.trim() || !userLocation.trim()) {
      return;
    }
    setChatStep('chatting');
    setIsLoading(true);

    const firstMessageText = `Hi, I'm ${userName} from ${userLocation}.`;
    const firstUserMessage: Message = { text: firstMessageText, sender: 'user' };

    try {
      // 1. Create chat document in Firestore
      const chatsColRef = collection(firestore, 'chats');
      const newChatRef = await addDocumentNonBlocking(chatsColRef, {
        startTime: serverTimestamp(),
        firstMessage: `Chat started by ${userName} from ${userLocation}.`,
      });

      if (newChatRef) {
        const newChatId = newChatRef.id;
        setChatId(newChatId);

        // 2. Save the initial AI message and the user's constructed first message
        saveMessage(INITIAL_MESSAGE, newChatId);
        saveMessage(firstUserMessage, newChatId);

        // 3. Update local state with messages
        setMessages([INITIAL_MESSAGE, firstUserMessage]);
        
        // 4. Call AI with the introductory context
        const response = await conversationalAi({ 
          question: 'Please greet me and ask how you can help.',
          userName: userName,
          userLocation: userLocation,
        });

        const aiMessage: Message = { text: response.answer, sender: 'ai' };
        setMessages((prev) => [...prev, aiMessage]);
        saveMessage(aiMessage, newChatId);
      }
    } catch (error) {
      console.error('AI Error:', error);
      const errorMessage: Message = {
        text: 'Sorry, I encountered an error starting the chat. Please try again.',
        sender: 'ai',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (input.trim() === '' || isLoading || !chatId) return;

    const userMessage: Message = { text: input, sender: 'user' };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    
    saveMessage(userMessage, chatId);

    try {
      const response = await conversationalAi({ question: input, userName, userLocation });
      const aiMessage: Message = { text: response.answer, sender: 'ai' };
      setMessages((prev) => [...prev, aiMessage]);
      saveMessage(aiMessage, chatId);
    } catch (error) {
      console.error('AI Error:', error);
      const errorMessage: Message = {
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'ai',
      };
      setMessages((prev) => [...prev, errorMessage]);
      saveMessage(errorMessage, chatId);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages, isOpen, chatStep]);

  return (
    <>
      <div className={cn("fixed bottom-6 right-6 z-50 transition-transform duration-300", isOpen ? 'scale-0' : 'scale-100')}>
        <Button
          onClick={handleOpenChat}
          className="rounded-full w-16 h-16 bg-primary hover:bg-primary/90 shadow-lg"
          aria-label="Open chat"
        >
          <MessageSquare className="h-8 w-8 text-primary-foreground" />
        </Button>
      </div>

      <div
        className={cn(
          'fixed bottom-6 right-6 z-50 w-[calc(100vw-48px)] max-w-sm flex flex-col transition-all duration-300 ease-in-out',
          isOpen ? 'opacity-100 translate-y-0 max-h-[80vh]' : 'opacity-0 translate-y-10 pointer-events-none'
        )}
      >
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl flex flex-col border border-gray-200 dark:border-gray-700 overflow-hidden h-full max-h-[inherit]">
          <header className="flex items-center justify-between p-4 border-b dark:border-gray-700">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Dr. Mark's Assistant</h3>
            <Button variant="ghost" size="icon" onClick={handleCloseChat}>
              <X className="h-5 w-5" />
              <span className="sr-only">Close chat</span>
            </Button>
          </header>

          {chatStep === 'collectInfo' ? (
            <div className="p-6 space-y-6 flex-grow">
              <div className="text-center">
                <div className="bg-primary text-primary-foreground rounded-full p-3 inline-block mb-4">
                  <Bot className="h-6 w-6" />
                </div>
                <h4 className="text-lg font-semibold">Welcome!</h4>
                <p className="text-sm text-muted-foreground">Please tell me your name and location to get started.</p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="name" placeholder="Your Name" value={userName} onChange={(e) => setUserName(e.target.value)} className="pl-9" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                   <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="location" placeholder="e.g., Nakuru, Kenya" value={userLocation} onChange={(e) => setUserLocation(e.target.value)} className="pl-9" />
                  </div>
                </div>
              </div>
              <Button onClick={handleStartChat} className="w-full" disabled={!userName.trim() || !userLocation.trim()}>
                Start Chat
              </Button>
            </div>
          ) : (
            <>
              <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
                <div className="space-y-4">
                  {messages.map((message, index) => (
                    <div key={index} className={cn('flex items-start gap-3', message.sender === 'user' ? 'justify-end' : 'justify-start')}>
                      {message.sender === 'ai' && (
                        <div className="bg-primary text-primary-foreground rounded-full p-2">
                          <Bot className="h-5 w-5" />
                        </div>
                      )}
                      <div className={cn('max-w-[75%] rounded-xl p-3 text-sm', message.sender === 'user' ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200' : 'bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200')}>
                        <p>{message.text}</p>
                      </div>
                      {message.sender === 'user' && (
                        <div className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full p-2">
                          <User className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex items-start gap-3 justify-start">
                        <div className="bg-primary text-primary-foreground rounded-full p-2">
                            <Bot className="h-5 w-5 animate-pulse" />
                        </div>
                        <div className="bg-gray-100 dark:bg-gray-900 rounded-xl p-3">
                            <div className="flex items-center space-x-1">
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-pulse delay-75"></span>
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-pulse delay-150"></span>
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-pulse delay-300"></span>
                            </div>
                        </div>
                    </div>
                    )}
                </div>
              </ScrollArea>

              <footer className="p-4 border-t dark:border-gray-700">
                <div className="flex items-center gap-2">
                  <Input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask a question..."
                    className="flex-1"
                    disabled={isLoading}
                  />
                  <Button onClick={handleSend} disabled={isLoading} className="rounded-full w-10 h-10 p-0">
                    <Send className="h-5 w-5" />
                    <span className="sr-only">Send message</span>
                  </Button>
                </div>
              </footer>
            </>
          )}
        </div>
      </div>
    </>
  );
}
