import React from 'react';
import { Package } from 'lucide-react';

interface SyntBrandLogoProps {
  className?: string;
}

/**
 * Replaceable SYNT SHIPPING cloud logo and wordmark.
 * To swap in a custom raster/SVG asset, replace the cloud graphic below
 * or render an <img> pointing to /assets/synt-cloud-logo.svg.
 */
export const SyntBrandLogo: React.FC<SyntBrandLogoProps> = ({
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center select-none ${className}`}
    >
      <div className="relative flex items-center justify-center">
        <svg
          className="h-32 w-48 sm:h-36 sm:w-56 lg:h-40 lg:w-64 drop-shadow-sm"
          viewBox="0 0 240 150"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="SYNT SHIPPING cloud logo"
        >
          <defs>
            <linearGradient
              id="syntCloudGradient"
              x1="28"
              y1="14"
              x2="212"
              y2="136"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#2D70B8" />
              <stop offset="100%" stopColor="#304FA0" />
            </linearGradient>
          </defs>
          <path
            d="M64 134h114c25.405 0 46-20.595 46-46 0-22.567-16.251-41.337-37.685-45.252C179.438 23.028 160.654 8.5 138.278 8.5c-24.451 0-44.959 17.262-49.913 40.26C84.74 47.735 80.918 47.18 76.962 47.18 51.932 47.18 31.64 67.472 31.64 92.502 31.64 115.421 45.524 134 64 134Z"
            fill="url(#syntCloudGradient)"
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center pt-5 pl-2">
          <Package
            className="h-14 w-14 sm:h-16 sm:w-16 text-white"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>
      </div>

      <h1 className="mt-3 text-center text-2xl sm:text-[28px] font-extrabold tracking-wide leading-tight">
        <span className="text-synt-primary">SYNT</span>{' '}
        <span className="text-synt-grey">SHIPPING</span>
      </h1>
    </div>
  );
};
