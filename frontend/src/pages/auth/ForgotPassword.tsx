import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, KeyRound, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { FormInput } from '../../components/ui/FormInput';
import { useForgotPasswordMutation } from '../../hooks/useAuthQueries';
import { AuthLayout } from '../../layouts/AuthLayout';
import { getApiErrorMessage } from '../../utils/apiError';

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email Address is required')
    .email('Please enter a valid email address'),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const ForgotPassword: React.FC = () => {
  const forgotPasswordMutation = useForgotPasswordMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (values: ForgotPasswordValues): Promise<void> => {
    if (isSubmitting) {
      return;
    }

    setServerError(null);
    setSuccessMessage(null);

    try {
      const message = await forgotPasswordMutation.mutateAsync({
        email: values.email.trim(),
      });
      setSuccessMessage(message);
    } catch (error: unknown) {
      setServerError(
        getApiErrorMessage(
          error,
          'Unable to process your password reset request right now.'
        )
      );
    }
  };

  return (
    <AuthLayout>
      <div className="mb-6 text-center">
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-synt-primary to-synt-navy text-white shadow-md shadow-synt-primary/20"
          aria-hidden="true"
        >
          <KeyRound className="h-7 w-7" strokeWidth={2} />
        </div>
        <h2 className="mt-4 text-xl font-bold tracking-tight text-gray-900">
          Reset your password
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-gray-500">
          Enter the email address associated with your account and we&apos;ll send
          you a reset link.
        </p>
      </div>

      {serverError ? (
        <div className="mb-5">
          <Alert variant="error" message={serverError} />
        </div>
      ) : null}

      {successMessage ? (
        <div className="mb-5">
          <Alert variant="success" message={successMessage} />
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4"
        aria-label="Forgot password form"
      >
        <FormInput
          icon={Mail}
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="pt-1">
          <Button
            type="submit"
            isLoading={isSubmitting}
            loadingText="Sending reset link..."
          >
            Send Reset Link
          </Button>
        </div>
      </form>

      <div className="mt-6 border-t border-gray-100 pt-5 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-synt-primary transition-colors hover:text-synt-secondary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Sign in
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
