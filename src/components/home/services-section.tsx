
'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { SERVICE_TIMES } from '@/lib/placeholder-data';
import { getImage } from '@/lib/placeholder-images';
import { fadeIn, bounce, staggerContainer } from '@/lib/animations';

export function ServicesSection() {
    const churchBuildingImage = getImage('church-building');

    return (
        <motion.section 
            id="services" 
            className="py-20 md:py-28 bg-white text-gray-800"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={staggerContainer}
        >
            <div
            className="container mx-auto px-6 text-center relative z-10"
            >
            <motion.h2 variants={fadeIn} className="text-4xl font-extrabold text-gray-900 mb-4">Join Us This Sunday</motion.h2>
            <motion.p variants={fadeIn} className="text-lg text-gray-600 max-w-3xl mx-auto mb-12">
                We can&apos;t wait to meet you. Our services are filled with passionate worship, inspiring messages, and a welcoming atmosphere for the whole family.
            </motion.p>
            <div className="grid md:grid-cols-2 gap-10 items-center">
                <motion.div variants={bounce} className="text-left bg-gray-100 p-8 rounded-xl shadow-lg">
                <h3 className="text-3xl font-bold mb-6 text-gray-900">Service Times</h3>
                <div className="divide-y divide-gray-300">
                    {SERVICE_TIMES.map((service) => (
                    <div key={service.name} className="py-4">
                        <p className="text-xl font-semibold text-primary">{service.name}</p>
                        <p className="text-gray-700 text-lg">{service.time}</p>
                    </div>
                    ))}
                </div>
                <div className="mt-6">
                    <h3 className="text-2xl font-bold mb-2 text-gray-900">Location</h3>
                    <a href="https://www.google.com/maps/place/Mountain+of+Deliverance+Church/@-0.2917997,36.1641031,17z/data=!4m6!3m5!1s0x18298dc3a704e6c7:0x39a3e36e4f3c7136!8m2!3d-0.2918051!4d36.166678!16s%2Fg%2F11vsn71q42?entry=ttu" target="_blank" rel="noopener noreferrer" className="text-gray-700 text-lg flex items-center hover:text-primary transition">
                    <FaMapMarkerAlt className="mr-2 text-yellow-500" />
                    Nakuru Nairobi Highway opposite Blankets Free Area
                    </a>
                </div>
                </motion.div>
                <motion.div variants={bounce} className="h-96 md:h-full rounded-xl shadow-lg overflow-hidden relative">
                    <Image
                    src={churchBuildingImage.imageUrl}
                    alt={churchBuildingImage.description}
                    fill
                    className="object-cover"
                    data-ai-hint={churchBuildingImage.imageHint}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    loading="lazy"
                    />
                </motion.div>
            </div>
            </div>
      </motion.section>
    );
}
