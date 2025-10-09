
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Send, 
  X, 
  Bot, 
  User, 
  Church,
  BookOpen,
  Heart,
  Phone,
  Mail,
  HelpingHand,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GeminiChatInput } from '@/ai/flows/gemini-chat-flow';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
};

type ChatStep = 'suggestions' | 'chatting';

const INITIAL_MESSAGE: Message = {
  id: '1',
  text: "Peace be with you! I'm Pastor Mark Keitany's ministry assistant. I'm here to help you with prayer requests, church information, spiritual guidance, or any questions about our ministry. How can I serve you today?",
  sender: 'ai',
  timestamp: new Date(),
};

const MINISTRY_SUGGESTIONS = [
  {
    icon: HelpingHand,
    label: 'Prayer Request',
    prompt: "I'd like to share a prayer request."
  },
  {
    icon: Church,
    label: 'Service Times',
    prompt: 'What are your church service times and locations?'
  },
  {
    icon: BookOpen,
    label: 'Spiritual Guidance',
    prompt: 'I need spiritual guidance about a situation.'
  },
  {
    icon: Heart,
    label: 'Recent Sermons',
    prompt: 'Can you tell me about the latest sermons?'
  }
];

const MINISTRY_INFO = {
  phone: '+254722656906',
  email: 'hello@modchurch.org',
  pastor_name: 'Pastor Mark Keitany'
};

export function MinistryChatBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatStep, setChatStep] = useState<ChatStep>('suggestions');
  const [hasMounted, setHasMounted] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const generateMessageId = () => {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  const addMessage = (text: string, sender: 'user' | 'ai') => {
    const newMessage: Message = {
      id: generateMessageId(),
      text,
      sender,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newMessage]);
  };
  
  const getFallbackResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('pray') || lowerMessage.includes('prayer')) {
      return "I receive your prayer request. Remember the words of Philippians 4:6-7 - 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.' Our prayer team will be interceding for you. Would you like to share more details?";
    }
    
    if (lowerMessage.includes('service') || lowerMessage.includes('time') || lowerMessage.includes('church')) {
      return `Our worship services are:\nSunday: 8:00 AM & 10:30 AM\nWednesday: 6:00 PM (Bible Study)\nWe'd love to welcome you! Our church is located in Nakuru, Kenya.`;
    }
    
    if (lowerMessage.includes('guidance') || lowerMessage.includes('help') || lowerMessage.includes('counsel')) {
      return "I'm here to offer spiritual support. For personal matters, Pastor Mark Keitany provides biblical counseling. Proverbs 3:5-6 reminds us: 'Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.'";
    }
    
    if (lowerMessage.includes('ministry') || lowerMessage.includes('program') || lowerMessage.includes('outreach')) {
      return "Pastor Mark Keitany's ministry focuses on evangelism, discipleship, and community transformation. We have weekly Bible studies, youth programs, women's and men's fellowships, and community outreach initiatives.";
    }
    
    return "Thank you for reaching out. I'm praying that you experience God's peace and guidance in your situation. How can I support you spiritually today?";
  };

  const getGeminiAIResponse = async (userMessage: string): Promise<string> => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage
        }),
      });
  
      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }
  
      const data = await response.json();
      
      if (data.response && typeof data.response === 'string') {
        return data.response;
      }
      
      return getFallbackResponse(userMessage);
      
    } catch (error) {
      console.error('Chat API Error:', error);
      return getFallbackResponse(userMessage);
    }
  };
  

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;
  
    const userMessage: Message = {
      id: generateMessageId(),
      text: messageText,
      sender: 'user',
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const aiResponse = await getGeminiAIResponse(messageText);
      addMessage(aiResponse, 'ai');
  
      if (chatStep === 'suggestions') {
        setChatStep('chatting');
      }
    } catch (error) {
      console.error('Error in chat:', error);
      addMessage("I apologize, but I'm having trouble connecting right now. Please try again in a moment.", 'ai');
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleQuickSuggestion = (suggestion: typeof MINISTRY_SUGGESTIONS[0]) => {
    if (chatStep === 'suggestions') {
      setChatStep('chatting');
    }
    handleSend(suggestion.prompt);
  };

  const handleOpenChat = () => {
    setIsOpen(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 300);
  };

  const handleCloseChat = () => {
    setIsOpen(false);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  if (!hasMounted) {
    return null;
  }

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50">
          <Button
            onClick={handleOpenChat}
            className="rounded-full w-16 h-16 bg-gradient-to-br from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 shadow-2xl transition-all duration-300 hover:scale-110 hover:shadow-3xl"
            aria-label="Open ministry chat"
          >
            <HelpingHand className="h-7 w-7 text-white" />
          </Button>
        </div>
      )}

      {/* Chat Window */}
      <div
        className={cn(
          'fixed z-50 transition-all duration-300 ease-out',
          // Mobile: full screen sheet from bottom
          'bottom-0 left-0 right-0 w-full h-[90vh] md:h-auto',
          // Desktop: pop-up in corner
          'md:bottom-6 md:right-6 md:w-full md:max-w-md md:max-h-[80vh]',
          isOpen
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-full md:translate-y-10 md:scale-95 pointer-events-none'
        )}
      >
        <div className={cn(
            "bg-white dark:bg-gray-900 shadow-2xl flex flex-col border border-gray-200 dark:border-gray-800 overflow-hidden h-full backdrop-blur-sm bg-opacity-95",
            // Mobile: rounded top
            "rounded-t-2xl md:rounded-2xl"
        )}>
          
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-blue-600 p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-white bg-opacity-20 rounded-full p-2">
                  <Church className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{MINISTRY_INFO.pastor_name}</h3>
                  <p className="text-green-100 text-sm">Ministry Assistant</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCloseChat}
                className="text-white hover:bg-white hover:bg-opacity-20 rounded-full"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3',
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.sender === 'ai' && (
                  <div className="flex-shrink-0">
                    <div className="bg-gradient-to-br from-green-500 to-blue-500 rounded-full p-2">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  </div>
                )}
                
                <div
                  className={cn(
                    'max-w-[80%] rounded-2xl p-4 transition-all duration-200 shadow-sm',
                    message.sender === 'user'
                      ? 'bg-gradient-to-br from-blue-500 to-green-500 text-white'
                      : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-600'
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.text}</p>
                  <div className={cn(
                    "text-xs mt-2 font-medium",
                    message.sender === 'user' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                  )}>
                    {formatTime(message.timestamp)}
                  </div>
                </div>

                {message.sender === 'user' && (
                  <div className="flex-shrink-0">
                    <div className="bg-gray-200 dark:bg-gray-600 rounded-full p-2">
                      <User className="h-4 w-4 text-gray-600 dark:text-gray-300" />
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0">
                  <div className="bg-gradient-to-br from-green-500 to-blue-500 rounded-full p-2">
                    <Bot className="h-4 w-4 text-white animate-pulse" />
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-700 rounded-2xl p-4 shadow-md">
                  <div className="flex space-x-1">
                    <div className="h-2 w-2 bg-green-400 rounded-full animate-bounce"></div>
                    <div className="h-2 w-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="h-2 w-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Ministry Suggestions */}
          {chatStep === 'suggestions' && messages.length <= 1 && (
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 text-center">
                How can we support you today?
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {MINISTRY_SUGGESTIONS.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickSuggestion(suggestion)}
                    className="flex flex-col items-center p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-700 hover:bg-green-50 dark:hover:bg-green-900/20 transition-all duration-200 group"
                  >
                    <suggestion.icon className="h-5 w-5 text-green-600 dark:text-green-400 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300 text-center">
                      {suggestion.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
            <div className="flex space-x-2">
              <Input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Share your prayer request or question..."
                className="flex-1 rounded-full"
                disabled={isLoading}
              />
              <Button
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                size="icon"
                className="rounded-full bg-gradient-to-br from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 transition-transform hover:scale-105"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Ministry Contact Footer */}
            <div className="flex justify-center space-x-4 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
              <a href={`tel:${MINISTRY_INFO.phone}`} className="text-xs text-gray-500 hover:text-green-600 transition-colors">
                <Phone className="h-3 w-3 inline mr-1" />
                Call Ministry
              </a>
              <a href={`mailto:${MINISTRY_INFO.email}`} className="text-xs text-gray-500 hover:text-green-600 transition-colors">
                <Mail className="h-3 w-3 inline mr-1" />
                Email Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
