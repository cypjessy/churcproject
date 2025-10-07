
'use client';
import React from 'react';

export default function ChurchLoader({ message = 'Gathering Grace…' }: { message?: string }) {
  return (
    <div
      aria-live="polite"
      role="status"
      className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900/90 text-white"
    >
      <div className="flex flex-col items-center gap-6 px-6">
        {/* Animated church SVG */}
        <div className="relative w-40 h-40 flex items-center justify-center">
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <defs>
              <linearGradient id="g" x1="0" x2="1">
                <stop offset="0" stopColor="#F59E0B" />
                <stop offset="1" stopColor="#F97316" />
              </linearGradient>
            </defs>

            {/* steeple + cross (stroke-draw animated) */}
            <g fill="none" stroke="url(#g)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path className="stroke-draw" d="M60 18 L44 38 L44 84 L76 84 L76 38 Z" />
              <path className="stroke-draw delay-1" d="M60 26 L60 46" />
              <path className="stroke-draw delay-2" d="M54 36 L66 36" />
            </g>

            {/* building base (filled, subtle glow pulse) */}
            <rect x="22" y="74" width="76" height="30" rx="4" fill="rgba(255,255,255,0.04)" className="pulse-fill" />
            <circle cx="60" cy="60" r="28" fill="url(#g)" opacity="0.06" className="soft-glow" />
          </svg>

          {/* subtle ring */}
          <span className="absolute -inset-3 rounded-full ring ring-orange-400/20 animate-spin-slow pointer-events-none" />
        </div>

        {/* text + subtle dots loader */}
        <div className="flex flex-col items-center">
          <div className="text-lg font-semibold tracking-tight drop-shadow-sm">{message}</div>
          <div className="mt-2 flex items-center gap-2">
            <span className="dot" />
            <span className="dot delay-1" />
            <span className="dot delay-2" />
          </div>
        </div>
      </div>
    </div>
  );
}
