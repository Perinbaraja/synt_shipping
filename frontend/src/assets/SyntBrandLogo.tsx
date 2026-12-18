import React, { useEffect, useState } from 'react';
import { useTenant } from '../hooks/useTenant';

interface SyntBrandLogoProps {
  className?: string;
  compact?: boolean;
}

const DefaultBrandIcon: React.FC<{ className?: string }> = ({
  className = 'h-28 w-28 sm:h-32 sm:w-32',
}) => (
  <svg
    className={`relative drop-shadow-lg ${className}`}
    viewBox="0 0 160 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Default shipping logo"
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
        <stop offset="0%" stopColor="var(--primary-color, #2D70B8)" />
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
);

/**
 * Renders the active tenant's logoUrl (from TanStack Query cache) with a
 * graceful fallback to the default SYNT SHIPPING vector emblem.
 */
export const SyntBrandLogo: React.FC<SyntBrandLogoProps> = ({
  className = '',
  compact = false,
}) => {
  const { tenant } = useTenant();
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [tenant?.logoUrl]);

  const brandName = tenant?.name ?? 'SYNT SHIPPING';
  const showCustomLogo = Boolean(tenant?.logoUrl) && !imageError;

  if (compact) {
    return (
      <div className={`flex items-center gap-2.5 select-none ${className}`}>
        {showCustomLogo ? (
          <img
            src={tenant?.logoUrl ?? ''}
            alt={brandName}
            onError={() => setImageError(true)}
            className="h-8 w-auto max-w-[130px] object-contain sm:h-9 sm:max-w-[140px]"
          />
        ) : (
          <DefaultBrandIcon className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
        )}
        <span
          className={`truncate text-sm font-extrabold tracking-tight text-gray-800 sm:text-base ${
            showCustomLogo ? 'hidden sm:inline' : ''
          }`}
        >
          {brandName}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center select-none ${className}`}
    >
      <div className="relative flex items-center justify-center">
        <div
          className="absolute inset-2 rounded-3xl bg-synt-primary/20 blur-2xl"
          aria-hidden="true"
        />
        {showCustomLogo ? (
          <img
            src={tenant?.logoUrl ?? ''}
            alt={brandName}
            onError={() => setImageError(true)}
            className="relative h-24 w-auto max-w-[240px] object-contain drop-shadow-md"
          />
        ) : (
          <DefaultBrandIcon />
        )}
      </div>

      <h1 className="mt-4 text-center text-2xl sm:text-[32px] font-extrabold tracking-tight leading-none text-synt-primary">
        {brandName}
      </h1>
      <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-400">
        Logistics &amp; Freight Portal
      </p>
    </div>
  );
};
