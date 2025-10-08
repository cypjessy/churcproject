'use client';

import { TOPIC_CONTENT } from '@/lib/placeholder-data';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Lightbulb, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

type TopicContent = {
  title: string;
  introduction: string;
  sections: { title: string; content: string }[];
  suggestions: { title: string; content: string }[];
};

export default function TopicPage() {
  const params = useParams();
  const topic = Array.isArray(params.topic) ? params.topic[0] : params.topic;

  const data = (TOPIC_CONTENT as Record<string, TopicContent>)[topic];

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-gray-300">Topic content not found. Please select a valid topic.</p>
      </div>
    );
  }

  return (
    <div 
        className="bg-inherit"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <Button asChild variant="ghost" className="mb-8 text-white hover:bg-white/10 hover:text-white">
            <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
            </Link>
        </Button>
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">{data.title}</h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">{data.introduction}</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-10">
            <Card className="bg-slate-900/50 border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <BookOpen className="w-6 h-6 text-primary" />
                  <span>Discussion Points</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8 pt-6">
                {data.sections.map((section, index) => (
                  <div key={index} className="prose prose-lg prose-invert max-w-none">
                    <h3 className="font-semibold text-xl">{section.title}</h3>
                    <p className="text-gray-300">{section.content}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
          
          <aside className="space-y-8">
            <Card className="bg-slate-900/50 border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <Lightbulb className="w-6 h-6 text-primary" />
                  <span>Practical Suggestions</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                {data.suggestions.map((suggestion, index) => (
                  <div key={index} className="p-4 bg-slate-800/70 rounded-lg">
                    <h4 className="font-semibold text-lg text-white mb-1">{suggestion.title}</h4>
                    <p className="text-gray-400">{suggestion.content}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </aside>
        </main>
      </div>
    </div>
  );
}
