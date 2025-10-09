import { notFound } from 'next/navigation';
import MinistryClientPage from './ministry-client-page';
import type { Metadata } from 'next';
import { MINISTRIES } from '@/lib/placeholder-data';

type Props = {
  params: Promise<{ slug: string }>;
};

// Generate static paths for all ministries
export async function generateStaticParams() {
  return MINISTRIES.map((ministry) => ({ slug: ministry.slug }));
}

// Metadata for SEO - now async and awaits params
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ministry = MINISTRIES.find((m) => m.slug === slug);

  if (!ministry) {
    return { title: 'Ministry Not Found' };
  }

  return {
    title: `${ministry.title} | DrMark.k`,
    description: ministry.description,
  };
}

// Main page — now async and awaits params
export default async function MinistryPage({ params }: Props) {
  const { slug } = await params;
  const ministry = MINISTRIES.find((m) => m.slug === slug);

  if (!ministry) notFound();

  return <MinistryClientPage ministry={ministry} />;
}
