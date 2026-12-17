import React, { forwardRef } from 'react';
import { LucideIcon } from 'lucide-react';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon: LucideIcon;
  error?: string;
  rightElement?: React.ReactNode;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ icon: Icon, error, rightElement, className = '', id, ...props }, ref) => {
    const inputId = id ?? props.name;

    return (
      <div className="w-full">
        <div
          className={`relative flex items-center rounded border bg-white transition-colors ${
            error
              ? 'border-red-500 focus-within:border-red-600 focus-within:ring-1 focus-within:ring-red-500'
              : 'border-synt-border focus-within:border-synt-primary focus-within:ring-1 focus-within:ring-synt-primary'
          }`}
        >
          <span className="pointer-events-none flex items-center pl-3 text-gray-400">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>

          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            className={`w-full bg-transparent py-2.5 pl-2.5 ${
              rightElement ? 'pr-10' : 'pr-3'
            } text-sm text-gray-800 placeholder-gray-400 focus:outline-none ${className}`}
            {...props}
          />

          {rightElement ? (
            <div className="absolute right-2 flex items-center">
              {rightElement}
            </div>
          ) : null}
        </div>

        {error ? (
          <p className="mt-1 text-xs text-red-600" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

FormInput.displayName = 'FormInput';
