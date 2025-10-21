
'use client';

import { useState, useRef, useEffect, FormEvent, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MessageSquare, X, Bot, User, Loader2, MapPin, Calendar, BookOpen } from 'lucide-react';
import { FaFacebook, FaYoutube, FaTiktok } from 'react-icons/fa6';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { SERVICE_TIMES, ABOUT_US, MINISTRIES } from '@/lib/placeholder-data';
import { useForm, useFieldArray } from 'react-hook-form';

interface Message {
  role: 'user' | 'assistant';
  content: React.ReactNode;
}

type ConversationState = 'idle' | 'awaiting_service_choice';

interface MinistryChatBubbleProps {
  onPlanVisitClick: () => void;
}

const socialLinks = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/profile.php?id=61558612450956',
    icon: FaFacebook,
    color: 'bg-blue-600 hover:bg-blue-700',
    description: 'Updates and live streams.'
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com/@rev.markkeitany?si=rmNeYasVnd-sklcp',
    icon: FaYoutube,
    color: 'bg-red-600 hover:bg-red-700',
    description: 'Past sermons and special content.'
  },
  {
    name: 'TikTok',
    href: 'https://vm.tiktok.com/ZMH7SM1om7eL5-0wh3c/',
    icon: FaTiktok,
    color: 'bg-black hover:bg-gray-800',
    description: 'Short, inspiring messages.'
  },
];

const suggestions = [
  "What are the service times?",
  "Where is the church located?",
  "How can I book an appointment?",
];

const SuggestionChips = ({ onSuggestionClick }: { onSuggestionClick: (suggestion: string) => void }) => {
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {suggestions.map((suggestion, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + index * 0.1 }}
        >
          <Button
            variant="outline"
            size="sm"
            className="rounded-full text-xs h-auto py-1.5 px-3 bg-slate-800 border-slate-700 hover:bg-slate-700 hover:text-white"
            onClick={() => onSuggestionClick(suggestion)}
          >
            {suggestion}
          </Button>
        </motion.div>
      ))}
    </div>
  );
};

const SocialLinksResponse = () => (
    <div className="space-y-2">
        <p>You can watch our services live on your favorite platform:</p>
        {socialLinks.map((social) => {
            const Icon = social.icon;
            return (
              <Link href={social.href} key={social.name} target="_blank" rel="noopener noreferrer" className="group block">
                <div className={`flex items-center p-3 rounded-lg transition-all duration-300 ${social.color}`}>
                  <Icon className="h-6 w-6 mr-3" />
                  <div className="flex-grow">
                    <h4 className="font-semibold text-base">{social.name}</h4>
                  </div>
                </div>
              </Link>
            )
          })}
    </div>
);


export function MinistryChatBubble({ onPlanVisitClick }: MinistryChatBubbleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationState, setConversationState] = useState<ConversationState>('idle');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [hasTracked, setHasTracked] = useState(false);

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
    if (isOpen) {
        if (messages.length === 0) {
             setMessages([{ role: 'assistant', content: (
                <div>
                  <p>Hello! I'm Dr. Mark Keitany's assistant. How can I help you today?</p>
                  <SuggestionChips onSuggestionClick={(suggestion) => handleSend(null, suggestion)} />
                </div>
             )}]);
        }
        if (!hasTracked) {
            setHasTracked(true);
        }
        scrollToBottom();
    }
  }, [isOpen, messages.length, hasTracked]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getServiceTimesResponse = () => {
    const groupedServices = SERVICE_TIMES.reduce((acc, service) => {
        const day = service.name.split(' ')[0];
        if (!acc[day]) {
            acc[day] = [];
        }
        acc[day].push(service);
        return acc;
    }, {} as Record<string, typeof SERVICE_TIMES>);

    return (
        <>
            <p>Here are our service times:</p>
            <div className="mt-2 space-y-3 text-left">
                {Object.entries(groupedServices).map(([day, services]) => (
                    <div key={day}>
                        <p className="font-semibold text-white">{day}</p>
                        <ul className="list-disc list-inside pl-2 text-slate-300">
                            {services.map((service, index) => (
                                <li key={index} className="text-sm">
                                    {service.name.substring(day.length).trim()}: <span className="text-slate-400">{service.time}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <p className="mt-4 font-semibold text-primary">Which service are you interested in attending?</p>
        </>
    );
  };

  const PlanVisitButton = () => (
    <div className="mt-2">
      <Button onClick={(e) => { e.preventDefault(); onPlanVisitClick(); }} size="sm" className="w-full">
        <Calendar className="mr-2 h-4 w-4" />
        Plan a Visit
      </Button>
    </div>
  );

  const AppointmentButton = () => (
    <div className="mt-2">
       <Button asChild size="sm" className="w-full">
        <Link href="/book-appointment">
            <BookOpen className="mr-2 h-4 w-4" />
            Book an Appointment
        </Link>
      </Button>
    </div>
  );

  const getCannedResponse = (input: string): { response: React.ReactNode, nextState: ConversationState } => {
    const lowercasedInput = input.toLowerCase().trim();
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'greetings', 'hy', 'helo'];
    const locationKeywords = ['location', 'where', 'address', 'directions', 'located', 'locaton', 'adres', 'direction'];
    const serviceKeywords = ['service', 'times', 'schedule', 'when do you meet', 'servis', 'tims', 'skedule'];
    const appointmentKeywords = ['appointment', 'meet pastor', 'book meeting', 'counseling', 'apointment', 'appontment', 'counceling'];
    const leaderKeywords = ['leader', 'pastor', 'leadership', 'who is in charge', 'lead pastor'];
    const watchOnlineKeywords = ['watch online', 'live stream', 'online service', 'facebook', 'youtube', 'tiktok', 'social media', 'channels'];
    const givingKeywords = ['give', 'giving', 'tithe', 'offering', 'support', 'donate', 'paybill'];
    const ministryKeywords = ['ministry', 'ministries', 'join a group', 'get involved', 'connect'];
    const eventsKeywords = ['events', 'what\'s happening', 'upcoming events', 'calendar'];
    const registerKeywords = ['register', 'join the church', 'become a member', 'sign up'];

    
    if (conversationState === 'awaiting_service_choice') {
        return {
            response: (
                <>
                    <p>That's wonderful! We would love to have you. You can let us know you're coming by clicking the button below.</p>
                    <PlanVisitButton />
                </>
            ),
            nextState: 'idle'
        }
    }

    if (greetings.some(greeting => lowercasedInput.startsWith(greeting))) {
      return { response: (
          <div>
            <p>Hello! I'm here to help. You can ask me about our service times, location, or how to book an appointment.</p>
            <SuggestionChips onSuggestionClick={(suggestion) => handleSend(null, suggestion)} />
          </div>
      ), nextState: 'idle' };
    }

    if (registerKeywords.some(keyword => lowercasedInput.includes(keyword))) {
        return {
            response: (
                <div className="space-y-2">
                    <p>We'd love for you to join our family! You can register as a member through our official registration form.</p>
                    <Button asChild size="sm" className="w-full">
                        <Link href="/register">
                            Go to Registration Form
                        </Link>
                    </Button>
                </div>
            ),
            nextState: 'idle'
        }
    }
    
    if (eventsKeywords.some(keyword => lowercasedInput.includes(keyword))) {
        return {
            response: (
                <div className="space-y-2">
                    <p>You can find all our upcoming events on the events section of our website.</p>
                    <Button asChild size="sm" className="w-full">
                        <Link href="/#events">
                            View Upcoming Events
                        </Link>
                    </Button>
                </div>
            ),
            nextState: 'idle'
        }
    }

    if (ministryKeywords.some(keyword => lowercasedInput.includes(keyword))) {
        return {
            response: (
                <div className="space-y-2">
                    <p>We have vibrant ministries for every age and stage of life, including for kids, youth, men, and women. You can learn more on our ministries section!</p>
                     <Button asChild size="sm" className="w-full">
                        <Link href="/#ministries">
                            Explore Ministries
                        </Link>
                    </Button>
                </div>
            ),
            nextState: 'idle'
        }
    }

    if (givingKeywords.some(keyword => lowercasedInput.includes(keyword))) {
        return {
            response: (
                <div className="space-y-2 text-left">
                    <p>Thank you for your heart to give! Your generosity helps us spread hope and transform lives.</p>
                    <div className="p-3 bg-slate-700/50 rounded-lg">
                        <h4 className="font-semibold text-white">M-Pesa Details</h4>
                        <p className="text-sm"><strong>Paybill:</strong> 843586</p>
                        <p className="text-sm"><strong>Account:</strong> MOD</p>
                    </div>
                </div>
            ),
            nextState: 'idle'
        }
    }

    if (watchOnlineKeywords.some(keyword => lowercasedInput.includes(keyword))) {
        return {
            response: <SocialLinksResponse />,
            nextState: 'idle',
        }
    }

    if (leaderKeywords.some(keyword => lowercasedInput.includes(keyword))) {
        return {
            response: (
                <div>
                  <p>Our Lead Pastor is {ABOUT_US.pastorName}. He loves connecting with people and would be happy to meet with you.</p>
                  <AppointmentButton />
                </div>
            ),
            nextState: 'idle'
        }
    }

    if (appointmentKeywords.some(keyword => lowercasedInput.includes(keyword))) {
        return {
            response: (
                <>
                    <p>Absolutely. To book an appointment with the pastor, please use our secure booking form by clicking the button below.</p>
                    <AppointmentButton />
                </>
            ),
            nextState: 'idle',
        }
    }

    if (locationKeywords.some(keyword => lowercasedInput.includes(keyword))) {
        return {
            response: (
                <div className="space-y-2">
                    <p>We are located on the Nakuru-Nairobi Highway, opposite Blankets, in the Free Area. We’d love for you to join us in person!</p>
                    <PlanVisitButton />
                </div>
            ),
            nextState: 'idle'
        };
    }

    if (serviceKeywords.some(keyword => lowercasedInput.includes(keyword))) {
        return {
            response: getServiceTimesResponse(),
            nextState: 'awaiting_service_choice'
        };
    }

    return { 
        response: (
            <div>
              <p>I can help with questions about our church. For example, you can ask about service times, our location, or how to book an appointment with the pastor.</p>
              <SuggestionChips onSuggestionClick={(suggestion) => handleSend(null, suggestion)} />
            </div>
        ),
        nextState: 'idle'
    };
  };

  const handleSend = async (e: FormEvent | null, suggestion: string | null = null) => {
    e?.preventDefault();
    const currentInput = suggestion || inputValue;
    if (!currentInput.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: currentInput };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    setTimeout(() => {
      const { response, nextState } = getCannedResponse(userMessage.content as string);
      const assistantMessage: Message = { role: 'assistant', content: response };
      setMessages((prev) => [...prev, assistantMessage]);
      setConversationState(nextState);
      setIsLoading(false);

    }, 500);
  };
  
  const handleToggleOpen = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setMessages([]);
      setInputValue('');
      setHasTracked(false);
      setConversationState('idle');
    }
  };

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
                    <h3 className="font-semibold text-white">Dr. Mark Keitany's Assistant</h3>
                    <p className="text-xs text-green-400">Online</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleToggleOpen(false)} aria-label="Close Chat">
                  <X className="h-5 w-5 text-slate-300" />
                </Button>
              </header>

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
                          'max-w-[80%] rounded-2xl px-4 py-2 text-sm',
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
