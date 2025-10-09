
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageSquare, Send, X, Bot, User, MapPin, Calendar, Compass } from 'lucide-react';
import { ConversationalAiOutput } from '@/ai/flows/conversational-ai-flow';
import type { ChatCategorizationOutput } from '@/ai/flows/chat-categorization-flow';
import { cn } from '@/lib/utils';
import { useFirestore } from '@/hooks/use-firebase-client';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp } from 'firebase/firestore';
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

  // Enhanced handleStartChat with better error handling
  const handleStartChat = async (firstQuestion?: string) => {
    if (!userName.trim() || !userLocation.trim()) return;
    setChatStep('chatting');
    setIsLoading(true);

    const firstMessageText = firstQuestion || `Hi, I'm ${userName} from ${userLocation}.`;
    const firstUserMessage: Message = { text: firstMessageText, sender: 'user' };

    try {
      if (!firestore) {
        console.error('Firestore not initialized');
        throw new Error("Firestore is not available. Please refresh the page.");
      }
      
      // Enhanced categorization with fallback
      let isImportant = false;
      try {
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
        const { isImportant: categorizedImportance }: ChatCategorizationOutput = await categorizeResponse.json();
        isImportant = categorizedImportance;

      } catch (categorizeError) {
        console.warn('Categorization API unavailable:', categorizeError);
        // Fallback logic
        isImportant = firstMessageText.toLowerCase().includes('urgent') || 
                     firstMessageText.toLowerCase().includes('emergency');
      }
      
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

        // Enhanced AI response with fallback
        try {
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
            throw new Error(`AI service responded with status: ${response.status}`);
          }
          
          const aiResponse: ConversationalAiOutput = await response.json();
          processAiResponse(aiResponse);
        } catch (aiError) {
          console.error('AI service error:', aiError);
          // Provide a friendly fallback response
          const fallbackResponse: ConversationalAiOutput = {
            answer: `Hello ${userName}! Thank you for reaching out from ${userLocation}. I'm Dr. Mark Keitany's assistant. How can I help you today?`,
            action: 'CONTINUE_CONVERSATION'
          };
          processAiResponse(fallbackResponse);
        }
      }
    } catch (error) {
      console.error('Chat start error:', error);
      const errorMessage: Message = {
        text: 'Sorry, I encountered an error starting the chat. Please try again in a moment.',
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
        throw new Error(`AI service error: ${response.status}`);
      }
      
      const aiResponse: ConversationalAiOutput = await response.json();
      processAiResponse(aiResponse);
    } catch (error) {
      console.error('AI Error:', error);
      const errorMessage: Message = {
        text: 'Sorry, I encountered an error processing your message. Please try again.',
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

  // Rest of your JSX remains exactly the same...
  return (
    <>
      <AppointmentForm 
        open={isAppointmentFormOpen}
        onOpenChange={setAppointmentFormOpen}
        userName={userName}
      />
      {/* Floating Button and Chat Window JSX... */}
      // ... (your existing JSX code)
    </>
  );
}
