import { TOPIC_CONTENT } from '@/lib/placeholder-data';
import { notFound } from 'next/navigation';
import TopicClientPage from './topic-client-page';
import type { Metadata } from 'next';

type Props = {
  params: { topic: string };
};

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

export function generateMetadata({ params }: Props): Metadata {
  const data = (TOPIC_CONTENT as Record<string, TopicContent>)[params.topic];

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

export default function TopicPage({ params }: Props) {
  const { topic: topicSlug } = params;
  const topic = (TOPIC_CONTENT as Record<string, TopicContent>)[topicSlug];

  if (!topic) {
    notFound();
  }

  return <TopicClientPage topic={topic} slug={topicSlug} />;
}
