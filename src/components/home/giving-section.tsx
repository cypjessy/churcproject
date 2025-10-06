
'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { fadeIn } from '@/lib/animations';

type GivingSectionProps = {
    onGiveClick: () => void;
};

export function GivingSection({ onGiveClick }: GivingSectionProps) {
    return (
        <motion.section 
            id="giving" 
            className="py-20 md:py-28 bg-white text-gray-800"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={{
                visible: {
                    opacity: 1,
                    transition: {
                        staggerChildren: 0.2,
                    },
                },
                hidden: { opacity: 0 }
            }}
        >
            <div
            className="container mx-auto px-6 text-center"
            >
            <motion.h2 variants={fadeIn} className="text-4xl font-extrabold text-gray-900 mb-4">Partner With Us</motion.h2>
            <motion.p variants={fadeIn} className="text-lg text-gray-600 max-w-3xl mx-auto mb-10">
                Your generosity enables us to fulfill our mission of reaching our city and beyond with the love of Christ. Thank you for your faithful giving.
            </motion.p>
            <motion.div variants={fadeIn}>
                <Button size="lg" className="px-12 py-5 h-auto text-xl font-bold rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-transform hover:scale-105" onClick={onGiveClick}>
                Give Securely Online
                </Button>
            </motion.div>
            </div>
        </motion.section>
    );
}
