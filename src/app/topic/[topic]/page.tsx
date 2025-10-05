
'use client';

import { useEffect, useState } from 'react';
import { topicDiscussionGeneration, TopicDiscussionGenerationOutput } from '@/ai/flows/topic-discussion-generation';
import { useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TopicPage() {
  const params = useParams();
  const topic = Array.isArray(params.topic) ? params.topic[0] : params.topic;
  const [data, setData] = useState<TopicDiscussionGenerationOutput | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (topic) {
      const formattedTopic = topic.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      const generateContent = async () => {
        setLoading(true);
        try {
          const result = await topicDiscussionGeneration({ topic: formattedTopic });
          setData(result);
        } catch (error) {
          console.error("Error generating topic content:", error);
        } finally {
          setLoading(false);
        }
      };
      generateContent();
    }
  }, [topic]);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: 'easeOut',
      },
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  if (loading) {
    return (
      <div className="bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
           <header className="text-center mb-12">
            <Skeleton className="h-12 w-3/4 mx-auto mb-4" />
            <Skeleton className="h-6 w-full max-w-3xl mx-auto" />
          </header>
          <main className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-10">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-2xl">
                    <BookOpen className="w-6 h-6 text-primary" />
                    <span>Discussion Points</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-8 w-1/2" />
                      <Skeleton className="h-24 w-full" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
            <aside className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-2xl">
                    <Lightbulb className="w-6 h-6 text-primary" />
                    <span>Practical Suggestions</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg space-y-2">
                       <Skeleton className="h-6 w-3/4" />
                       <Skeleton className="h-12 w-full" />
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

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-gray-600 dark:text-gray-300">Could not load topic content. Please try again later.</p>
      </div>
    );
  }

  return (
    <motion.div 
        className="bg-gray-50 dark:bg-gray-900"
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <motion.header variants={fadeIn} className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">{data.title}</h1>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">{data.introduction}</p>
        </motion.header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <motion.div variants={fadeIn} className="lg:col-span-2 space-y-10">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <BookOpen className="w-6 h-6 text-primary" />
                  <span>Discussion Points</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8 pt-6">
                {data.sections.map((section, index) => (
                  <div key={index} className="prose prose-lg dark:prose-invert max-w-none">
                    <h3 className="font-semibold text-xl">{section.title}</h3>
                    <p className="text-gray-700 dark:text-gray-300">{section.content}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.aside variants={fadeIn} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <Lightbulb className="w-6 h-6 text-primary" />
                  <span>Practical Suggestions</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                {data.suggestions.map((suggestion, index) => (
                  <div key={index} className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                    <h4 className="font-semibold text-lg text-gray-800 dark:text-white mb-1">{suggestion.title}</h4>
                    <p className="text-gray-600 dark:text-gray-400">{suggestion.content}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.aside>
        </main>
      </div>
    </motion.div>
  );
}
