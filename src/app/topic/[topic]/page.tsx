
import { TOPIC_CONTENT } from '@/lib/placeholder-data';
import { notFound } from 'next/navigation';
import TopicClientPage from './topic-client-page';
import type { Metadata } from 'next';

type TopicContent = {
  title: string;
  introduction: string;
  sections: { title: string; content: string }[];
  suggestions: { title: string; content: string }[];
};

export async function generateStaticParams() {
  return Object.keys(TOPIC_CONTENT).map((topic) => ({
    topic,
  }));
}

export async function generateMetadata({ params }: { params: { topic: string } }): Promise<Metadata> {
  const { topic } = params;
  const data = (TOPIC_CONTENT as Record<string, TopicContent>)[topic];

  if (!data) {
    return {
      title: 'Topic Not Found'
    }
  }

  return {
    title: `${data.title} | DrMark.k`,
    description: data.introduction,
  }
}

export default function TopicPage({ params }: { params: { topic: string } }) {
  const topic = (TOPIC_CONTENT as Record<string, TopicContent>)[params.topic];

  if (!topic) {
    notFound();
  }

  return <TopicClientPage topic={topic} />;
}
