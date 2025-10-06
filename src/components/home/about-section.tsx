
'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { ABOUT_US } from '@/lib/placeholder-data';
import { getImage } from '@/lib/placeholder-images';
import { fadeIn, bounce, staggerContainer } from '@/lib/animations';

export function AboutSection() {
    const pastorImage = getImage('pastor');
    const aboutBgImage = getImage('about-bg');
    const aboutBgMobileImage = getImage('about-bg-mobile');

    return (
        <motion.section 
            id="about" 
            className="py-20 md:py-28 relative"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={staggerContainer}
        >
            <Image
            src={aboutBgImage.imageUrl}
            alt={aboutBgImage.description}
            fill
            className="hidden md:block object-cover object-center"
            data-ai-hint={aboutBgImage.imageHint}
            priority
            />
            <Image
            src={aboutBgMobileImage.imageUrl}
            alt={aboutBgMobileImage.description}
            fill
            className="block md:hidden object-cover object-center"
            data-ai-hint={aboutBgMobileImage.imageHint}
            priority
            />
            <div className="absolute inset-0 bg-black/70 z-0" />
            <div
            className="container mx-auto px-6 relative z-10"
            >
            <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
                <motion.div className="order-2 md:order-1 text-white" variants={fadeIn}>
                <h2 className="text-4xl font-extrabold mb-4">{ABOUT_US.title}</h2>
                <p className="text-lg text-gray-200 mb-6">{ABOUT_US.subtitle}</p>
                <p className="text-gray-300 mb-4 leading-relaxed">{ABOUT_US.description}</p>
                <div className="mt-8">
                    <h3 className="text-2xl font-bold">{ABOUT_US.pastorName}</h3>
                    <p className="text-gray-400">{ABOUT_US.pastorTitle}</p>
                </div>
                </motion.div>
                <motion.div className="order-1 md:order-2" variants={bounce}>
                <div className="rounded-xl shadow-2xl overflow-hidden aspect-[3/4] relative">
                    <Image
                    src={pastorImage.imageUrl}
                    alt={pastorImage.description}
                    fill
                    className="object-cover object-top"
                    data-ai-hint={pastorImage.imageHint}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    loading="lazy"
                    />
                </div>
                </motion.div>
            </div>
            </div>
      </motion.section>
    );
}
