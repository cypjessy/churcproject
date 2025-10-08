
'use client';

import { useMemo } from 'react';
import { useParams, notFound } from 'next/navigation';
import { MINISTRIES } from '@/lib/placeholder-data';
import { getImage } from '@/lib/placeholder-images';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Mail, User } from 'lucide-react';

export async function generateStaticParams() {
  return MINISTRIES.map((ministry) => ({
    slug: ministry.slug,
  }));
}

export default function MinistryPage() {
  const params = useParams();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;

  const ministry = useMemo(() => MINISTRIES.find((m) => m.slug === slug), [slug]);

  if (!ministry) {
    notFound();
  }

  const image = getImage(ministry.imageId);

  return (
    <div className="bg-slate-900 text-white min-h-screen">
      <div className="relative h-64 md:h-80">
        <Image
          src={image.imageUrl}
          alt={image.description}
          fill
          className="object-cover"
          data-ai-hint={image.imageHint}
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/70 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="container mx-auto">
            <Button asChild variant="ghost" className="mb-4 text-white hover:bg-white/10 hover:text-white">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                </Link>
            </Button>
            <h1 className="text-4xl md:text-6xl font-extrabold text-white">
              {ministry.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <main className="lg:col-span-2 space-y-8">
            <p className="text-xl text-gray-300 leading-relaxed">
              {ministry.details.introduction}
            </p>
            {ministry.details.sections.map((section, index) => (
              <div key={index}>
                <h2 className="text-3xl font-bold text-primary mb-4 pb-2 border-b-2 border-primary/20">
                  {section.title}
                </h2>
                <p className="text-gray-300 leading-loose">{section.content}</p>
              </div>
            ))}
          </main>
          
          <aside>
            <Card className="bg-slate-800/50 border-white/10 sticky top-28">
              <CardHeader>
                <CardTitle>Get Connected</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Have questions or want to get involved? Reach out to our ministry leader.
                </p>
                <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-primary" />
                    <div>
                        <p className="font-semibold">{ministry.details.contact.name}</p>
                        <p className="text-sm text-gray-400">{ministry.details.contact.title}</p>
                    </div>
                </div>
                 <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-primary" />
                    <a href={`mailto:${ministry.details.contact.email}`} className="text-blue-400 hover:underline">
                        {ministry.details.contact.email}
                    </a>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
