
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAdmin } from '@/contexts/admin-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardSummaryOutput } from '@/ai/flows/dashboard-summary-flow';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, AlertTriangle, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AiAssistantBriefing() {
  const { stats, members, sermons, user } = useAdmin();
  const [suggestions, setSuggestions] = useState<DashboardSummaryOutput | null>(null);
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

  const fetchSuggestions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/dashboard-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch suggestions from the AI assistant.');
      }

      const summary: DashboardSummaryOutput = await response.json();
      setSuggestions(summary);
    } catch (e: any) {
      setError("I'm having trouble generating suggestions right now. Please try again later.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [stats, newMembersToday, sermons, user?.displayName]);

  useEffect(() => {
    fetchSuggestions();
  }, [fetchSuggestions]);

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
                    <Button variant="link" onClick={fetchSuggestions} className="p-0 h-auto mt-2 text-red-300">Try again</Button>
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
                <span className="text-xl font-bold tracking-tight">AI Daily Suggestions</span>
            </CardTitle>
        </CardHeader>
        <CardContent>
            {suggestions?.recommendations && suggestions.recommendations.length > 0 ? (
                 <ul className="space-y-3">
                    {suggestions.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start gap-3">
                            <Lightbulb className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                            <p className="text-white text-base">{rec}</p>
                        </li>
                    ))}
                 </ul>
            ) : (
                <p className="text-slate-300">No suggestions at this time.</p>
            )}
        </CardContent>
    </Card>
  );
}
