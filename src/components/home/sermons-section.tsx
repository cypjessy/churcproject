
'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { SermonPlayer } from '@/components/sermon-player';
import { LATEST_SERMONS } from '@/lib/placeholder-data';
import { fadeIn, bounce, staggerContainer } from '@/lib/animations';

export function SermonsSection() {
    return (
        <motion.section 
            id="sermons" 
            className="py-20 md:py-28 bg-white text-gray-800"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={staggerContainer}
        >
            <div className="container mx-auto px-6 relative z-10">
            <motion.div
                className="text-center mb-12"
                variants={fadeIn}
            >
                <h2 className="text-4xl font-extrabold text-gray-900">Recent Messages</h2>
                <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                Catch up on our latest sermons. Be encouraged and challenged by God&apos;s word anytime, anywhere.
                </p>
            </motion.div>
            <motion.div
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
                variants={staggerContainer}
            >
                {LATEST_SERMONS.map((sermon) => (
                <motion.div key={sermon.id} variants={bounce} className="rounded-xl shadow-lg overflow-hidden bg-gray-50 border border-gray-200">
                    <SermonPlayer videoUrl={sermon.videoUrl} title={sermon.title} />
                    <div className="p-6">
                    <h3 className="text-xl font-bold mb-1 text-gray-900">{sermon.title}</h3>
                    <p className="text-gray-500">{sermon.speaker} | {sermon.date}</p>
                    </div>
                </motion.div>
                ))}
            </motion.div>
            <motion.div
                className="text-center mt-12"
                variants={fadeIn}
            >
                <Button asChild size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
                    <Link href="https://www.youtube.com/channel/UClJC1T28ehRu4iEOfspIIvQ" target="_blank">View All Sermons</Link>
                </Button>
            </motion.div>
            </div>
      </motion.section>
    );
}
