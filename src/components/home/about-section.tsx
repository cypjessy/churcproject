'use client';

import * as React from 'react';
import Image from 'next/image';
import { ABOUT_US } from '@/lib/placeholder-data';
import { getImage } from '@/lib/placeholder-images';
import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

export function AboutSection() {
    const pastorImage1 = getImage('pastor');
    const pastorImage2 = getImage('pastor-2');
    const aboutBgImage = getImage('about-bg');
    const aboutBgMobileImage = getImage('about-bg-mobile');
    const pastorImages = [pastorImage1, pastorImage2];

    const autoplayPlugin = React.useRef(
        Autoplay({ delay: 3000, stopOnInteraction: false })
    );

    const { ref, inView } = useInView({
        triggerOnce: true,
        threshold: 0.2,
    });

    const containerVariants = {
        hidden: {},
        visible: {
            transition: {
                staggerChildren: 0.2,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -50 },
        visible: { 
            opacity: 1, 
            x: 0,
            transition: {
                duration: 0.8,
                ease: 'easeOut'
            }
        },
    };

    return (
        <motion.section 
            id="about" 
            className="py-20 md:py-28 relative"
            ref={ref}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
        >
            <Image
            src={aboutBgImage.imageUrl}
            alt={aboutBgImage.description}
            fill
            className="hidden md:block object-cover object-center"
            data-ai-hint={aboutBgImage.imageHint}
            />
            <Image
            src={aboutBgMobileImage.imageUrl}
            alt={aboutBgMobileImage.description}
            fill
            className="block md:hidden object-cover object-center"
            data-ai-hint={aboutBgMobileImage.imageHint}
            />
            <div className="absolute inset-0 bg-black/70 z-0" />
            <div
            className="container mx-auto px-6 relative z-10"
            >
            <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
                <motion.div 
                    className="order-2 md:order-1 text-white"
                    variants={containerVariants}
                >
                    <motion.h2 className="text-4xl font-extrabold mb-4" variants={itemVariants}>{ABOUT_US.title}</motion.h2>
                    <motion.p className="text-lg text-gray-200 mb-6" variants={itemVariants}>{ABOUT_US.subtitle}</motion.p>
                    <motion.p className="text-gray-300 mb-4 leading-relaxed" variants={itemVariants}>{ABOUT_US.description}</motion.p>
                    <motion.div className="mt-8" variants={itemVariants}>
                        <h3 className="text-2xl font-bold">{ABOUT_US.pastorName}</h3>
                        <p className="text-gray-400">{ABOUT_US.pastorTitle}</p>
                    </motion.div>
                </motion.div>
                <div className="order-1 md:order-2">
                    <Carousel
                        plugins={[autoplayPlugin.current]}
                        className="w-full"
                    >
                        <CarouselContent>
                            {pastorImages.map((image, index) => (
                            <CarouselItem key={index}>
                                <div className="p-1">
                                <Card className="rounded-xl shadow-2xl overflow-hidden aspect-[3/4] relative bg-transparent border-0">
                                    <CardContent className="flex aspect-[3/4] items-center justify-center p-0">
                                        <Image
                                            src={image.imageUrl}
                                            alt={image.description}
                                            fill
                                            className="object-cover object-top"
                                            data-ai-hint={image.imageHint}
                                            sizes="(max-width: 768px) 100vw, 50vw"
                                            priority={index === 0}
                                        />
                                    </CardContent>
                                </Card>
                                </div>
                            </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white bg-black/30 hover:bg-black/50 border-none" />
                        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white bg-black/30 hover:bg-black/50 border-none" />
                    </Carousel>
                </div>
            </div>
            </div>
      </motion.section>
    );
}
