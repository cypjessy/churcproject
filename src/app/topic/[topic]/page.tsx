
'use client';

import { TOPIC_CONTENT } from '@/lib/placeholder-data';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';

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

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-gray-600 dark:text-gray-300">Topic content not found. Please select a valid topic.</p>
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
