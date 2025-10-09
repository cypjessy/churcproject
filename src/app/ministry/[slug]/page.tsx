
import { notFound } from 'next/navigation';
import MinistryClientPage from './ministry-client-page';
import type { Metadata } from 'next';
import { MINISTRIES } from '@/lib/placeholder-data';

type Props = {
  params: { slug: string };
};

export async function generateStaticParams() {
  return MINISTRIES.map((ministry) => ({
    slug: ministry.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = params;
  const ministry = MINISTRIES.find((m) => m.slug === slug);

  if (!ministry) {
    return { title: 'Ministry Not Found' };
  }

  return {
    title: `${ministry.title} | DrMark.k`,
    description: ministry.description,
  };
}

export default async function MinistryPage({ params }: Props) {
  const { slug } = params;
  const ministry = MINISTRIES.find((m) => m.slug === slug);

  if (!ministry) notFound();

  return <MinistryClientPage ministry={ministry} />;
}
