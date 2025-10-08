'use client';

import { Button } from '@/components/ui/button';

type GivingSectionProps = {
    onGiveClick: () => void;
};

export function GivingSection({ onGiveClick }: GivingSectionProps) {
    return (
        <section 
            id="giving" 
            className="py-20 md:py-28 bg-inherit"
        >
            <div
            className="container mx-auto px-6 text-center"
            >
            <h2 className="text-4xl font-extrabold text-white mb-4">Partner With Us</h2>
            <p className="text-lg text-gray-300 max-w-3xl mx-auto mb-10">
                Your generosity enables us to fulfill our mission of reaching our city and beyond with the love of Christ. Thank you for your faithful giving.
            </p>
            <div>
                <Button size="lg" className="px-12 py-5 h-auto text-xl font-bold rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 hover:scale-105" onClick={onGiveClick}>
                Give Securely Online
                </Button>
            </div>
            </div>
        </section>
    );
}
