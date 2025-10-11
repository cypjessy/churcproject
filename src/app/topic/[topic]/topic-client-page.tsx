
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Lightbulb, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getImage } from '@/lib/placeholder-images';
import Image from 'next/image';

type TopicContent = {
  title: string;
  introduction: string;
  sections: { title: string; content: string }[];
  suggestions: { title: string; content: string }[];
};

type TopicClientPageProps = {
  topic: TopicContent;
  slug: string;
}

export default function TopicClientPage({ topic, slug }: TopicClientPageProps) {

  const image = getImage(`topic-${slug}`);
    
  if (!topic) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-gray-300">Topic content not found. Please select a valid topic.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 text-white min-h-screen">
      {/* Hero Section */}
      <div className="relative h-80 md:h-96">
        <Image
          src={image.imageUrl}
          alt={image.description}
          fill
          className="object-cover"
          data-ai-hint={image.imageHint}
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="container mx-auto">
             <Button asChild variant="ghost" className="mb-4 text-white hover:bg-white/10 hover:text-white px-2">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                </Link>
            </Button>
            <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight">
              {topic.title}
            </h1>
            <p className="mt-4 text-lg md:text-xl text-slate-300 max-w-3xl">{topic.introduction}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          <main className="lg:col-span-2 space-y-10">
              <Card className="bg-transparent border-0 shadow-none">
                  <CardHeader className="px-0">
                    <CardTitle className="flex items-center gap-3 text-3xl font-bold text-primary border-b border-primary/20 pb-3">
                    <BookOpen className="w-7 h-7" />
                    <span>In-Depth Discussion</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-8 text-slate-200 text-lg leading-relaxed prose prose-lg prose-invert max-w-none px-0">
                    {topic.sections.map((section, index) => (
                    <div key={index}>
                        <h3 className="font-bold text-2xl text-white mb-3">{section.title}</h3>
                        <p>{section.content}</p>
                    </div>
                    ))}
                </CardContent>
              </Card>
          </main>
          
          <aside className="space-y-8 lg:sticky lg:top-24 self-start">
            <Card className="bg-slate-800/50 border border-white/10 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <Lightbulb className="w-6 h-6 text-yellow-400" />
                  <span className="text-white">Practical Steps</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {topic.suggestions.map((suggestion, index) => (
                  <div key={index} className="p-4 bg-slate-900/60 rounded-lg border border-white/10 transition-all hover:border-yellow-400/50 hover:bg-slate-800/80">
                    <h4 className="font-semibold text-lg text-yellow-400 mb-1">{suggestion.title}</h4>
                    <p className="text-slate-300">{suggestion.content}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

