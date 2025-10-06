
'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { getImage } from '@/lib/placeholder-images';
import { fadeIn, bounce, staggerContainer } from '@/lib/animations';

type OracleTvSectionProps = {
    onSupportClick: () => void;
};

export function OracleTvSection({ onSupportClick }: OracleTvSectionProps) {
    const oracleTvImage = getImage('oracle-tv');
    
    return (
        <motion.section 
            id="oracle-tv" 
            className="py-20 md:py-28 bg-white text-gray-800"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={staggerContainer}
        >
            <div
            className="container mx-auto px-6"
            >
            <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
                <motion.div variants={bounce} className="h-96 md:h-[500px] rounded-xl shadow-lg overflow-hidden relative">
                <Image
                    src={oracleTvImage.imageUrl}
                    alt={oracleTvImage.description}
                    fill
                    className="object-cover"
                    data-ai-hint={oracleTvImage.imageHint}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    loading="lazy"
                />
                </motion.div>
                <motion.div variants={fadeIn} className="text-left">
                <h2 className="text-4xl font-extrabold text-gray-900 mb-4">Broadcasting Hope: Oracle TV</h2>
                <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                    Oracle TV is our media ministry dedicated to spreading the gospel beyond our church walls. Through television broadcasts and online streaming, we are reaching thousands of homes across the nation with powerful messages of hope, faith, and deliverance. It's a vital tool for discipleship and evangelism in the digital age.
                </p>
                <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                    Your support can help us continue this vital work. By giving to Oracle TV, you partner with us to produce high-quality content, cover airtime costs, and expand our reach to touch even more lives with the love of Christ.
                </p>
                <Button size="lg" className="px-10 py-4 h-auto text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-transform hover:scale-105" onClick={onSupportClick}>
                    Support Oracle TV
                </Button>
                </motion.div>
            </div>
            </div>
        </motion.section>
    );
}
