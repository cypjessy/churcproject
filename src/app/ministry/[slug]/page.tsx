
import { MINISTRIES } from '@/lib/placeholder-data';
import { notFound } from 'next/navigation';
import MinistryClientPage from './ministry-client-page';
import type { Metadata } from 'next';

// export async function generateStaticParams() {
//   return MINISTRIES.map((ministry) => ({
//     slug: ministry.slug,
//   }));
// }

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const ministry = MINISTRIES.find((m) => m.slug === params.slug);

  if (!ministry) {
    return {
      title: 'Ministry Not Found'
    }
  }

  return {
    title: `${ministry.title} | DrMark.k`,
    description: ministry.description,
  }
}

export default function MinistryPage({ params }: { params: { slug: string } }) {
  const ministry = MINISTRIES.find((m) => m.slug === params.slug);

  if (!ministry) {
    notFound();
  }

  return <MinistryClientPage ministry={ministry} />;
}
