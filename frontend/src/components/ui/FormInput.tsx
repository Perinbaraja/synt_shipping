import React, { forwardRef } from 'react';
import { LucideIcon } from 'lucide-react';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon: LucideIcon;
  label?: string;
  error?: string;
  rightElement?: React.ReactNode;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  (
    { icon: Icon, label, error, rightElement, className = '', id, ...props },
    ref
  ) => {
    const inputId = id ?? props.name;

    return (
      <div className="w-full">
        {label ? (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-xs font-semibold text-gray-700"
          >
            {label}
          </label>
        ) : null}

        <div
          className={`relative flex items-center rounded-lg border bg-white transition-all ${
            error
              ? 'border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/20'
              : 'border-gray-300 focus-within:border-synt-primary focus-within:ring-2 focus-within:ring-synt-primary/20'
          }`}
        >
          <span className="pointer-events-none flex items-center pl-3.5 text-gray-400">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>

          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            className={`w-full bg-transparent py-2.5 pl-3 ${
              rightElement ? 'pr-10' : 'pr-3.5'
            } text-sm text-gray-900 placeholder-gray-400 focus:outline-none ${className}`}
            {...props}
          />

          {rightElement ? (
            <div className="absolute right-2.5 flex items-center">
              {rightElement}
            </div>
          ) : null}
        </div>

        {error ? (
          <p className="mt-1.5 text-xs text-red-600" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

FormInput.displayName = 'FormInput';
