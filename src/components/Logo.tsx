import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 36, className = '' }: LogoProps) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 40 40" 
      width={size} 
      height={size} 
      fill="none"
      className={`shrink-0 ${className}`}
      aria-label="Kisan Saathi Logo"
    >
      <rect width="40" height="40" rx="10" fill="#EDF4E9" stroke="#E2E6DF" strokeWidth="1" />
      {/* Stem & Leaves in deep forest green */}
      <path d="M20 31V17" stroke="#1E4D2B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 22C15.5 22 12 18.5 12 14C16.5 14 20 17.5 20 22Z" fill="#245C3F" />
      <path d="M20 18C24.5 18 28 14.5 28 10C23.5 10 20 13.5 20 18Z" fill="#4A7C59" />
      {/* Water droplet / Sun sprout */}
      <path d="M20 9C20 9 17.5 12 17.5 13.5C17.5 14.88 18.62 16 20 16C21.38 16 22.5 14.88 22.5 13.5C22.5 12 20 9 20 9Z" fill="#1E4D2B" />
    </svg>
  );
}
