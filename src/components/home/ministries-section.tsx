
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FaArrowRight } from 'react-icons/fa6';
import { MINISTRIES } from '@/lib/placeholder-data';
import { getImage } from '@/lib/placeholder-images';

export function MinistriesSection() {
    const ministriesBgImage = getImage('ministries-bg-desktop');
    const ministriesBgMobileImage = getImage('ministries-bg-mobile');

    return (
        <section 
            id="ministries" 
            className="py-20 md:py-28 relative"
        >
            <Image
            src={ministriesBgImage.imageUrl}
            alt={ministriesBgImage.description}
            fill
            className="hidden md:block object-cover object-center"
            data-ai-hint={ministriesBgImage.imageHint}
            priority
            />
            <Image
            src={ministriesBgMobileImage.imageUrl}
            alt={ministriesBgMobileImage.description}
            fill
            className="block md:hidden object-cover object-center"
            data-ai-hint={ministriesBgMobileImage.imageHint}
            priority
            />
            <div className="absolute inset-0 bg-black/80 z-0" />
            <div className="container mx-auto px-6 relative z-10">
            <div
                className="text-center mb-12"
            >
                <h2 className="text-4xl font-extrabold text-white">Find Your Place</h2>
                <p className="text-lg text-gray-200 max-w-3xl mx-auto">
                We have vibrant ministries for every age and stage of life. Find a community where you can connect, grow, and serve.
                </p>
            </div>
            <div
                className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8"
            >
                {MINISTRIES.map((ministry) => {
                const image = getImage(ministry.imageId);
                return (
                    <div key={ministry.id} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] text-white flex flex-col">
                      <div className="relative w-full h-48 rounded-t-2xl overflow-hidden">
                          <Image
                          src={image.imageUrl}
                          alt={image.description}
                          fill
                          className="object-cover"
                          data-ai-hint={image.imageHint}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                          placeholder="blur"
                          blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAFklEQVR4nGN49+7d/x+HEAD/X/8/ADLhBG/dK3U+AAAAAElFTkSuQmCC"
                          />
                      </div>
                      <div className="p-6 flex flex-col flex-grow">
                          <h4 className="text-sm font-bold uppercase tracking-wider text-primary mb-2">{ministry.heading}</h4>
                          <h3 className="text-2xl font-bold mb-2 text-white">{ministry.title}</h3>
                          <p className="text-gray-200 mb-4 flex-grow">{ministry.description}</p>
                          <Link href={`/ministry/${ministry.slug}`} className="font-semibold text-yellow-400 hover:text-yellow-500 flex items-center mt-auto">
                          Learn More <FaArrowRight className="ml-1" />
                          </Link>
                      </div>
                    </div>
                );
                })}
            </div>
            </div>
      </section>
    );
}
