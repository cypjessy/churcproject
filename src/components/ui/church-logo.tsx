
'use client';

import { cn } from "@/lib/utils";

interface ChurchLogoProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export function ChurchLogo({ className, ...props }: ChurchLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className={cn("h-16 w-16", className)}
      {...props}
    >
      <defs>
        <clipPath id="circleClip">
          <circle cx="50" cy="50" r="48" />
        </clipPath>
      </defs>
      
      {/* Background Circle */}
      <circle cx="50" cy="50" r="48" fill="#FFFFFF" />

      {/* Blue Mountain and Border */}
      <path 
        d="M2 50 A 48 48 0 1 1 98 50 A 48 48 0 1 1 2 50 Z M 25 80 L 30 70 L 35 75 L 40 68 L 45 78 L 50 65 L 55 75 L 60 62 L 65 72 L 70 65 L 75 80 Z"
        fill="#1E2A78"
        clipPath="url(#circleClip)"
      />

      {/* White Snow Caps */}
      <path 
        d="M50 25 L35 55 L65 55 Z M 40 55 L 30 70 L45 70 Z M 60 55 L 70 70 L55 70 Z"
        fill="#FFFFFF"
      />

      {/* Red Cross */}
      <path 
        d="M45 10 H 55 V 35 H 70 V 45 H 55 V 60 H 45 V 45 H 30 V 35 H 45 Z"
        fill="#D93434"
      />

      {/* Text Elements */}
      <text x="50" y="65" fontFamily="Arial, sans-serif" fontSize="8" fontWeight="bold" textAnchor="middle" fill="#1E2A78">
        MOUNTAIN
      </text>
      <text x="50" y="74" fontFamily="Georgia, serif" fontStyle="italic" fontSize="7" textAnchor="middle" fill="#1E2A78">
        Of
      </text>
      <text x="50" y="84" fontFamily="Arial, sans-serif" fontSize="9" fontWeight="bold" textAnchor="middle" fill="#1E2A78">
        DELIVERANCE
      </text>
      <text x="50" y="93" fontFamily="Arial, sans-serif" fontSize="6" fontWeight="bold" textAnchor="middle" fill="#1E2A78">
        CHURCH
      </text>
    </svg>
  );
}
