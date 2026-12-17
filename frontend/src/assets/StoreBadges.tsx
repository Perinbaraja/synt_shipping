import React from 'react';
import { appEnv } from '../utils/env';

/**
 * Clean vector placeholders for Google Play and Apple App Store badges.
 * Replace with official raster/SVG badge assets in /public/assets if desired.
 */
export const StoreBadges: React.FC = () => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 pt-5">
      <a
        href={appEnv.googlePlayUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Get it on Google Play"
        className="inline-flex h-10 min-w-[132px] items-center gap-2 rounded-md bg-black px-3 text-white transition-opacity hover:opacity-90"
      >
        <svg
          className="h-5 w-5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M3.5 2.5L13.8 12 3.5 21.5c-.3-.3-.5-.8-.5-1.3V3.8c0-.5.2-1 .5-1.3Z" fill="#00D2FF" />
          <path d="M17.2 8.9 13.8 12l3.4 3.1 3.7-2.1c.7-.4.7-1.6 0-2l-3.7-2.1Z" fill="#FFCE00" />
          <path d="M3.5 21.5 13.8 12l3.4 3.1-12.5 7.1c-.4.2-.9.1-1.2-.7Z" fill="#FF3A44" />
          <path d="M3.5 2.5c.3-.8.8-.9 1.2-.7l12.5 7.1-3.4 3.1L3.5 2.5Z" fill="#00F076" />
        </svg>
        <span className="flex flex-col leading-none text-left">
          <span className="text-[8px] uppercase tracking-wider text-gray-300">
            GET IT ON
          </span>
          <span className="text-[13px] font-semibold tracking-tight">
            Google Play
          </span>
        </span>
      </a>

      <a
        href={appEnv.appleAppStoreUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Download on the App Store"
        className="inline-flex h-10 min-w-[132px] items-center gap-2 rounded-md bg-black px-3 text-white transition-opacity hover:opacity-90"
      >
        <svg
          className="h-5 w-5 shrink-0 fill-current"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
        </svg>
        <span className="flex flex-col leading-none text-left">
          <span className="text-[8px] tracking-tight text-gray-300">
            Download on the
          </span>
          <span className="text-[13px] font-semibold tracking-tight">
            App Store
          </span>
        </span>
      </a>
    </div>
  );
};
