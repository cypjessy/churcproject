
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageSquare, Send, X, Bot, User, MapPin, Calendar, Compass } from 'lucide-react';
import { ConversationalAiOutput } from '@/ai/flows/conversational-ai-flow';
import type { ChatCategorizationOutput } from '@/ai/flows/chat-categorization-flow';
import { cn } from '@/lib/utils';
import { useFirestore } from '@/firebase';
import { addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp, doc } from 'firebase/firestore';
import { Label } from '@/components/ui/label';
import { AppointmentForm } from '@/components/appointment-form';

type Message = {
  text: string;
  sender: 'user' | 'ai';
};

type ChatStep = 'collectInfo' | 'chatting';

const INITIAL_MESSAGE: Message = {
  text: "I'm Dr. Mark Keitany's assistant. How can I help you today?",
  sender: 'ai',
};

const SUGGESTIONS = [
  {
    text: 'Schedule Appointment',
    message: "I'd like to schedule an appointment.",
    icon: Calendar,
  },
  {
    text: 'Where are we located?',
    message: 'Where are you located?',
    icon: Compass,
  },
];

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
  const [isAppointmentFormOpen, setAppointmentFormOpen] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  
  useEffect(() => {
    setHasMounted(true);
  }, []);


  const resetState = () => {
    setMessages([]);
    setChatId(null);
    setInput('');
    setUserName('');
    setUserLocation('');
    setChatStep('collectInfo');
  };

  const resetInactivityTimer = () => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      if (!isOpen) resetState();
    }, 120000);
  };

  const handleOpenChat = () => {
    setIsOpen(true);
    if (!chatId) resetState();
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
  };

  const handleCloseChat = () => {
    setIsOpen(false);
    resetInactivityTimer();
  };

  useEffect(() => {
    return () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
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

  const processAiResponse = (response: ConversationalAiOutput) => {
    const aiMessage: Message = { text: response.answer, sender: 'ai' };
    setMessages((prev) => [...prev, aiMessage]);
    if (chatId) {
      saveMessage(aiMessage, chatId);
    }
    if (response.action === 'SHOW_APPOINTMENT_FORM') {
      setAppointmentFormOpen(true);
    }
  };

  const handleStartChat = async (firstQuestion?: string) => {
    if (!userName.trim() || !userLocation.trim()) return;
    setChatStep('chatting');
    setIsLoading(true);

    const firstMessageText = firstQuestion || `Hi, I'm ${userName} from ${userLocation}.`;
    const firstUserMessage: Message = { text: firstMessageText, sender: 'user' };

    try {
      if (!firestore) {
        throw new Error("Firestore is not initialized.");
      }
      
      const categorizeResponse = await fetch('/api/ai/categorize-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firstMessage: firstMessageText }),
      });
      if (!categorizeResponse.ok) {
        const text = await categorizeResponse.text();
        console.error('Categorization API error:', categorizeResponse.status, text);
        throw new Error('Failed to categorize message.');
      }
      const { isImportant }: ChatCategorizationOutput = await categorizeResponse.json();
      
      const chatsColRef = collection(firestore, 'chats');
      const newChatRef = await addDocumentNonBlocking(chatsColRef, {
        startTime: serverTimestamp(),
        firstMessage: firstMessageText,
        read: false,
        archived: false,
        isImportant: isImportant,
      });

      if (newChatRef) {
        const newChatId = newChatRef.id;
        setChatId(newChatId);
        saveMessage(INITIAL_MESSAGE, newChatId);
        saveMessage(firstUserMessage, newChatId);
        setMessages([INITIAL_MESSAGE, firstUserMessage]);

        const response = await fetch('/api/ai/conversational-ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                question: firstQuestion || 'Please greet me and ask how you can help.',
                userName,
                userLocation,
            }),
        });
        if (!response.ok) {
            throw new Error('Failed to get AI response.');
        }
        const aiResponse: ConversationalAiOutput = await response.json();
        processAiResponse(aiResponse);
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

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (textToSend.trim() === '' || isLoading || !chatId) return;

    const userMessage: Message = { text: textToSend, sender: 'user' };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    saveMessage(userMessage, chatId);

    try {
        const response = await fetch('/api/ai/conversational-ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: textToSend, userName, userLocation }),
        });
        if (!response.ok) {
            throw new Error('Failed to get AI response.');
        }
        const aiResponse: ConversationalAiOutput = await response.json();
        processAiResponse(aiResponse);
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

  const handleSuggestionClick = (suggestionMessage: string) => {
    handleOpenChat();
    if (chatStep === 'collectInfo') {
      if (!userName || !userLocation) return;
      handleStartChat(suggestionMessage);
    } else {
      handleSend(suggestionMessage);
    }
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isOpen, chatStep]);

  if (!hasMounted) {
    return null;
  }

  return (
    <>
      <AppointmentForm 
        open={isAppointmentFormOpen}
        onOpenChange={setAppointmentFormOpen}
        userName={userName}
      />
      {/* Floating Button */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
            <div
              className="absolute bottom-full right-0 mb-4 flex flex-col items-end gap-3"
            >
              {SUGGESTIONS.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion.message)}
                  className="flex items-center gap-2 rounded-full bg-background px-4 py-2 text-sm font-medium text-foreground shadow-lg transition-all duration-200 hover:bg-muted hover:scale-105"
                >
                  <suggestion.icon className="h-4 w-4 text-primary" />
                  {suggestion.text}
                </button>
              ))}
            </div>
          )}

        {!isOpen && (
          <Button onClick={handleOpenChat} className="rounded-full w-16 h-16 bg-primary hover:bg-primary/90 shadow-lg transition-all duration-200 hover:scale-110" aria-label="Open chat">
            <MessageSquare className="h-8 w-8 text-primary-foreground" />
          </Button>
        )}
      </div>

      {/* Chat Window */}
      <div
        className={cn(
          'fixed bottom-6 right-6 z-50 w-[calc(100vw-48px)] max-w-sm flex flex-col transition-all duration-300 ease-in-out',
          isOpen ? 'opacity-100 translate-y-0 max-h-[80vh]' : 'opacity-0 translate-y-10 pointer-events-none'
        )}
      >
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl flex flex-col border border-gray-200 dark:border-gray-700 overflow-hidden h-full max-h-[inherit]">
          <header className="flex-shrink-0 flex items-center justify-between p-4 border-b dark:border-gray-700">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Dr. Mark's Assistant</h3>
            <Button variant="ghost" size="icon" onClick={handleCloseChat}>
              <X className="h-5 w-5" />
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

              <Button onClick={() => handleStartChat()} className="w-full transition-transform hover:scale-105" disabled={!userName.trim() || !userLocation.trim()}>
                Start Chat
              </Button>
            </div>
          ) : (
            <>
              {/* Scrollable Messages */}
              <div className="flex-1 overflow-y-auto p-4" ref={scrollAreaRef}>
                <div className="space-y-4">
                  {messages.map((message, index) => (
                    <div key={index} className={cn('flex items-start gap-3', message.sender === 'user' ? 'justify-end' : 'justify-start')}>
                      {message.sender === 'ai' && (
                        <div className="bg-primary text-primary-foreground rounded-full p-2">
                          <Bot className="h-5 w-5" />
                        </div>
                      )}
                      <div
                        className={cn(
                          'max-w-[75%] rounded-xl p-3 text-sm',
                          message.sender === 'user'
                            ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                            : 'bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200'
                        )}
                      >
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
              </div>

              {/* Fixed Input */}
              <footer className="flex-shrink-0 p-4 border-t dark:border-gray-700">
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
                  <Button onClick={() => handleSend()} disabled={isLoading} className="rounded-full w-10 h-10 p-0 transition-transform hover:scale-110">
                    <Send className="h-5 w-5" />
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
