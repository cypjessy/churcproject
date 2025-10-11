
import { notFound } from 'next/navigation';
import MinistryClientPage from './ministry-client-page';
import type { Metadata } from 'next';
import { MINISTRIES } from '@/lib/placeholder-data';

type Props = {
  params: { slug: string };
};

// Generate static paths for all ministries
export async function generateStaticParams() {
  return MINISTRIES.map((ministry) => ({ slug: ministry.slug }));
}

// Metadata for SEO - now synchronous
export function generateMetadata({ params }: Props): Metadata {
  const ministry = MINISTRIES.find((m) => m.slug === params.slug);

  if (!ministry) {
    return { title: 'Ministry Not Found' };
  }

  return {
    title: `${ministry.title} | Dr. Mark Keitany`,
    description: ministry.description,
  };
}

// Main page - now synchronous
export default function MinistryPage({ params }: Props) {
  const { slug } = params;
  const ministry = MINISTRIES.find((m) => m.slug === slug);

  if (!ministry) notFound();

  return <MinistryClientPage ministry={ministry} />;
}

    

    
