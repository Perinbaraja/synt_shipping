import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SyntBrandLogo } from '../assets/SyntBrandLogo';

interface AuthLayoutProps {
  children: React.ReactNode;
}

const HIGHLIGHTS = [
  'Real-time shipment tracking & dispatch visibility',
  'Encrypted session & role-based access control',
  'Centralized fleet, carrier, and manifest operations',
];

/**
 * Centered two-column authentication layout with SYNT SHIPPING branding on the left
 * and an elevated auth card on the right.
 */
export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/60 px-4 py-10 sm:px-6 lg:px-10">
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-synt-primary/5 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-synt-navy/5 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-10 md:flex-row md:gap-12 lg:gap-16">
        {/* Left Branding Section */}
        <section
          aria-label="SYNT SHIPPING Brand"
          className="flex w-full flex-col items-center justify-center md:w-1/2"
        >
          <SyntBrandLogo />

          <ul className="mt-8 hidden space-y-2.5 text-sm text-gray-600 md:block">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-synt-primary"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Right Auth Card Section */}
        <section className="flex w-full justify-center md:w-1/2">
          <div className="w-full max-w-[410px] rounded-2xl border border-gray-200/80 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
            {children}
          </div>
        </section>
      </div>
    </main>
  );
};
