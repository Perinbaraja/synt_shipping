import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface SecurityIllustrationProps {
  className?: string;
}

/**
 * Clean circular security badge for the top of authentication cards.
 */
export const SecurityIllustration: React.FC<SecurityIllustrationProps> = ({
  className = '',
}) => {
  return (
    <div
      className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-synt-primary to-synt-navy text-white shadow-md shadow-synt-primary/20 ${className}`}
      aria-hidden="true"
    >
      <ShieldCheck className="h-7 w-7" strokeWidth={2} />
    </div>
  );
};
