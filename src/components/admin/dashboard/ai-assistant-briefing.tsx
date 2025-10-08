
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAdmin } from '@/contexts/admin-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { generateDashboardSummary, DashboardSummaryOutput } from '@/ai/flows/dashboard-summary-flow';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, CheckCircle, AlertTriangle, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AiAssistantBriefing() {
  const { stats, members, sermons, user } = useAdmin();
  const [suggestion, setSuggestion] = useState<DashboardSummaryOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const newMembersToday = useMemo(() => {
    return members.filter(member => {
        const createdAt = member.createdAt?.toDate ? member.createdAt.toDate() : new Date(0);
        return createdAt >= today;
    }).length;
  }, [members]);

  const fetchSuggestion = useCallback(async () => {
    if (isCompleted) return;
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
      setSuggestion(summary);
    } catch (e: any) {
      setError("I'm having trouble generating a suggestion right now. Please try again later.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [stats, newMembersToday, sermons, user, isCompleted]);

  useEffect(() => {
    fetchSuggestion();
  }, [fetchSuggestion]);

  const handleComplete = () => {
    setIsCompleted(true);
  }

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900 border-slate-700">
        <CardContent className="p-6">
          <Skeleton className="h-24 w-full" />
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
                    <Button variant="link" onClick={fetchSuggestion} className="p-0 h-auto mt-2 text-red-300">Try again</Button>
                </div>
            </CardContent>
        </Card>
    )
  }

  if (isCompleted) {
    return (
        <Card className="bg-green-900/20 border-green-500/30 text-green-300">
            <CardContent className="p-6 flex items-center gap-4">
                <CheckCircle className="h-6 w-6 flex-shrink-0" />
                <div>
                    <h4 className="font-bold">Suggestion Complete!</h4>
                    <p>Great job! Check back later for new suggestions.</p>
                </div>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card className="bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900 border-slate-700 shadow-2xl overflow-hidden">
        <CardHeader>
            <CardTitle className="flex items-center gap-3">
                <Sparkles className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold tracking-tight">AI Daily Suggestion</span>
            </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-yellow-400 mt-1 flex-shrink-0" />
                <p className="text-white text-base">{suggestion?.recommendation || "No immediate actions required. Great work!"}</p>
            </div>
            {suggestion?.recommendation && (
                <Button onClick={handleComplete} size="sm" className="bg-green-600 hover:bg-green-700 text-white flex-shrink-0 w-full sm:w-auto">
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Mark as Complete
                </Button>
            )}
        </CardContent>
    </Card>
  );
}
