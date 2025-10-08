
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAdmin } from '@/contexts/admin-context';
import { Card, CardContent } from '@/components/ui/card';
import { generateDashboardSummary, DashboardSummaryOutput } from '@/ai/flows/dashboard-summary-flow';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

function useTypingAnimation(text: string, speed = 30) {
  const [typedText, setTypedText] = useState('');

  useEffect(() => {
    setTypedText('');
    if (text) {
      const timeout = setTimeout(() => {
        let i = 0;
        const intervalId = setInterval(() => {
          setTypedText(prev => prev + text.charAt(i));
          i++;
          if (i >= text.length) {
            clearInterval(intervalId);
          }
        }, speed);

        return () => clearInterval(intervalId);
      }, speed);
      
      return () => clearTimeout(timeout);
    }
  }, [text, speed]);

  return typedText;
}

export function AiAssistantBriefing() {
  const { stats, members, sermons, user } = useAdmin();
  const [briefing, setBriefing] = useState<DashboardSummaryOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const newMembersToday = useMemo(() => {
    return members.filter(member => {
        const createdAt = member.createdAt?.toDate ? member.createdAt.toDate() : new Date(0);
        return createdAt >= today;
    }).length;
  }, [members]);

  const fetchBriefing = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const summary = await generateDashboardSummary({
        stats: {
          pendingAppointments: stats.pendingAppointments,
          unreadChats: stats.unreadChats,
          unreadVisits: stats.unreadVisits,
          importantAppointments: stats.importantAppointments,
          importantChats: stats.importantChats,
          newMembersToday,
          sermonCount: sermons.length
        },
        pastorName: user?.displayName || undefined
      });
      setBriefing(summary);
    } catch (e: any) {
      setError("I'm having trouble generating a summary right now. Please check back in a moment.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [stats, newMembersToday, sermons, user]);

  useEffect(() => {
    fetchBriefing();
    const interval = setInterval(fetchBriefing, 60000); // Refresh every 60 seconds
    return () => clearInterval(interval);
  }, [fetchBriefing]); 
  
  const typedGreeting = useTypingAnimation(briefing?.greeting || '');
  const typedRecommendation = useTypingAnimation(briefing?.recommendation || '');

  if (isLoading && !briefing) {
    return (
      <Card className="bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900 border-slate-700">
        <CardContent className="p-6">
          <Skeleton className="h-40 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
        <Card className="bg-red-900/20 border-red-500/30 text-red-300">
            <CardContent className="p-6 flex items-start gap-4">
                <AlertTriangle className="h-6 w-6 flex-shrink-0" />
                <div>
                    <h4 className="font-bold">AI Assistant Error</h4>
                    <p>{error}</p>
                    <Button variant="link" onClick={fetchBriefing} className="p-0 h-auto mt-2 text-red-300">Try again</Button>
                </div>
            </CardContent>
        </Card>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900 border-slate-700 shadow-2xl overflow-hidden">
        <CardContent className="p-6 text-white relative">
          <div className="absolute top-4 right-4 text-primary opacity-20">
              <Sparkles className="h-16 w-16" />
          </div>
          <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="h-6 w-6 text-primary" />
                <h3 className="text-xl font-bold tracking-tight">{typedGreeting}</h3>
              </div>
              <div className="space-y-2 border-l-2 border-primary/30 pl-4 ml-3">
                {briefing?.observations.map((obs, i) => (
                   <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: (typedGreeting.length * 0.03) + (i * 0.3) }}
                        className="flex items-start gap-2"
                    >
                        <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <p>{obs}</p>
                   </motion.div>
                ))}
              </div>
               <div className="mt-4 border-t border-slate-700 pt-4 ml-3">
                    <p className="font-semibold text-primary">{typedRecommendation}</p>
              </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
