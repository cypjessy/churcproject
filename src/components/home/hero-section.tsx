'use client';

import React from 'react';

type HeroSectionProps = {
  onPlanVisitClick: () => void;
};

export function HeroSection({ onPlanVisitClick }: HeroSectionProps) {
  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center bg-gray-900 text-white">
      <div className="text-center z-10">
        <h1 className="text-4xl md:text-6xl font-bold mb-4">Hero Section</h1>
        <p className="text-lg md:text-xl mb-8">This is a placeholder. Please provide the new code for the hero section.</p>
        <button onClick={onPlanVisitClick} className="bg-primary text-primary-foreground px-6 py-3 rounded-md">
          Plan a Visit
        </button>
      </div>
    </section>
  );
}