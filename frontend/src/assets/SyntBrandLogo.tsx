import React from 'react';

interface SyntBrandLogoProps {
  className?: string;
}

/**
 * Modern SYNT SHIPPING emblem & wordmark.
 * Replaceable via /assets/synt-cloud-logo.svg or this component.
 */
export const SyntBrandLogo: React.FC<SyntBrandLogoProps> = ({
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center select-none ${className}`}
    >
      <div className="relative flex items-center justify-center">
        <div
          className="absolute inset-2 rounded-3xl bg-synt-primary/20 blur-2xl"
          aria-hidden="true"
        />
        <svg
          className="relative h-28 w-28 sm:h-32 sm:w-32 drop-shadow-lg"
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="SYNT SHIPPING logo"
        >
          <defs>
            <linearGradient
              id="syntBadgeGradient"
              x1="16"
              y1="12"
              x2="144"
              y2="148"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#2D70B8" />
              <stop offset="55%" stopColor="#304FA0" />
              <stop offset="100%" stopColor="#20236B" />
            </linearGradient>
          </defs>

          <rect
            x="14"
            y="14"
            width="132"
            height="132"
            rx="34"
            fill="url(#syntBadgeGradient)"
          />
          <rect
            x="20"
            y="20"
            width="120"
            height="120"
            rx="28"
            stroke="#FFFFFF"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />

          {/* Transit speed lines */}
          <path
            d="M32 68H50"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M26 82H46"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M34 96H48"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.4"
          />

          {/* Isometric 3D shipping parcel */}
          <path
            d="M88 42L122 60V98L88 116L54 98V60L88 42Z"
            fill="rgba(255, 255, 255, 0.12)"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M54 60L88 78L122 60L88 42L54 60Z"
            fill="rgba(255, 255, 255, 0.2)"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M88 78V116"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M71 51L105 69"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.95"
          />
        </svg>
      </div>

      <h1 className="mt-4 text-center text-2xl sm:text-[32px] font-extrabold tracking-tight leading-none">
        <span className="text-synt-primary">SYNT</span>{' '}
        <span className="text-synt-grey">SHIPPING</span>
      </h1>
      <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-400">
        Logistics &amp; Freight Portal
      </p>
    </div>
  );
};
