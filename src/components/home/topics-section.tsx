'use client';

import Image from 'next/image';
import { TopicCarousel } from '@/components/topic-carousel';
import { getImage } from '@/lib/placeholder-images';

export function TopicsSection() {
    const topicsBgDesktopImage = getImage('topics-bg-desktop');
    const topicsBgMobileImage = getImage('topics-bg-mobile');

    return (
        <section 
            id="topics" 
            className="py-20 md:py-28 relative"
        >
            <Image
            src={topicsBgDesktopImage.imageUrl}
            alt={topicsBgDesktopImage.description}
            fill
            className="hidden md:block object-cover object-center"
            data-ai-hint={topicsBgDesktopImage.imageHint}
            loading="lazy"
            />
            <Image
            src={topicsBgMobileImage.imageUrl}
            alt={topicsBgMobileImage.description}
            fill
            className="block md:hidden object-cover object-center"
            data-ai-hint={topicsBgMobileImage.imageHint}
            loading="lazy"
            />
            <div className="absolute inset-0 bg-black/80 z-0" />
            <div className="container mx-auto px-6 relative z-10">
            <div
                className="text-center mb-12"
            >
                <h2 className="text-4xl font-extrabold text-white">Content By Topic</h2>
                <p className="text-lg text-gray-200 max-w-3xl mx-auto">
                Find biblical wisdom and practical guidance on topics that matter to you.
                </p>
            </div>
            <TopicCarousel />
            </div>
      </section>
    );
}
