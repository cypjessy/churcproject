
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import { MINISTRIES } from '@/lib/placeholder-data';
import { getImage } from '@/lib/placeholder-images';
import { fadeIn, bounce, staggerContainer } from '@/lib/animations';

export function MinistriesSection() {
    const ministriesBgImage = getImage('ministries-bg-desktop');
    const ministriesBgMobileImage = getImage('ministries-bg-mobile');

    return (
        <motion.section 
            id="ministries" 
            className="py-20 md:py-28 relative"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={staggerContainer}
        >
            <Image
            src={ministriesBgImage.imageUrl}
            alt={ministriesBgImage.description}
            fill
            className="hidden md:block object-cover object-center"
            data-ai-hint={ministriesBgImage.imageHint}
            loading="lazy"
            />
            <Image
            src={ministriesBgMobileImage.imageUrl}
            alt={ministriesBgMobileImage.description}
            fill
            className="block md:hidden object-cover object-center"
            data-ai-hint={ministriesBgMobileImage.imageHint}
            loading="lazy"
            />
            <div className="absolute inset-0 bg-black/80 z-0" />
            <div className="container mx-auto px-6 relative z-10">
            <motion.div
                className="text-center mb-12"
                variants={fadeIn}
            >
                <h2 className="text-4xl font-extrabold text-white">Find Your Place</h2>
                <p className="text-lg text-gray-200 max-w-3xl mx-auto">
                We have vibrant ministries for every age and stage of life. Find a community where you can connect, grow, and serve.
                </p>
            </motion.div>
            <motion.div
                className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8"
                variants={staggerContainer}
            >
                {MINISTRIES.map((ministry) => {
                const image = getImage(ministry.imageId);
                return (
                    <motion.div key={ministry.id} variants={bounce} className="bg-card/40 dark:bg-card/20 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
                    <div className="relative w-full h-48">
                        <Image
                        src={image.imageUrl}
                        alt={image.description}
                        fill
                        className="object-cover"
                        data-ai-hint={image.imageHint}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        loading="lazy"
                        />
                    </div>
                    <div className="p-6">
                        <h3 className="text-2xl font-bold mb-2 text-white">{ministry.title}</h3>
                        <p className="text-gray-200 mb-4">{ministry.description}</p>
                        <Link href="#" className="font-semibold text-yellow-400 hover:text-yellow-500 flex items-center">
                        Learn More <FaArrowRight className="ml-1" />
                        </Link>
                    </div>
                    </motion.div>
                );
                })}
            </motion.div>
            </div>
      </motion.section>
    );
}
