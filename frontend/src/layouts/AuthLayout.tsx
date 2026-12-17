import React from 'react';
import { SyntBrandLogo } from '../assets/SyntBrandLogo';

interface AuthLayoutProps {
  children: React.ReactNode;
}

/**
 * Centered two-column authentication layout with SYNT SHIPPING branding on the left
 * and the light-grey auth card on the right.
 */
export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-white px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center gap-10 md:flex-row md:gap-14 lg:gap-20">
        {/* Left Branding Section */}
        <section
          aria-label="SYNT SHIPPING Brand"
          className="flex w-full flex-col items-center justify-center md:w-1/2"
        >
          <SyntBrandLogo />
        </section>

        {/* Right Auth Card Section */}
        <section className="flex w-full justify-center md:w-1/2">
          <div className="w-full max-w-[380px] rounded-md bg-synt-card p-7 shadow-card sm:p-8">
            {children}
          </div>
        </section>
      </div>
    </main>
  );
};
