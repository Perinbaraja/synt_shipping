import React from 'react';

interface SecurityIllustrationProps {
  className?: string;
}

/**
 * Circular security/login illustration positioned at the top of the auth card.
 */
export const SecurityIllustration: React.FC<SecurityIllustrationProps> = ({
  className = '',
}) => {
  return (
    <div
      className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-200 ${className}`}
      aria-hidden="true"
    >
      <svg
        className="h-14 w-14"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="32" cy="32" r="30" fill="#EBF2FA" />
        {/* User silhouette */}
        <circle cx="28" cy="24" r="7.5" fill="#2D70B8" />
        <path
          d="M15 44.5C15 38.701 20.82 34 28 34C32.4 34 36.29 35.75 38.65 38.45"
          stroke="#2D70B8"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Security lock badge */}
        <rect
          x="35"
          y="33"
          width="16"
          height="14"
          rx="3"
          fill="#20236B"
        />
        <path
          d="M39 33v-3.2a4 4 0 0 1 8 0V33"
          stroke="#20236B"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="43" cy="40" r="1.75" fill="#FFFFFF" />
      </svg>
    </div>
  );
};
