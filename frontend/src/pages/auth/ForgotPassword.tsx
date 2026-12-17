import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { SecurityIllustration } from '../../assets/SecurityIllustration';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { FormInput } from '../../components/ui/FormInput';
import { AuthLayout } from '../../layouts/AuthLayout';
import { authService } from '../../services/authService';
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
      const message = await authService.forgotPassword({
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
      <div className="mb-5 text-center">
        <SecurityIllustration />
        <h2 className="mt-4 text-lg font-bold text-synt-grey">
          Forgot Password
        </h2>
        <p className="mt-1 text-xs text-gray-500">
          Enter your registered email address to receive reset instructions.
        </p>
      </div>

      {serverError ? (
        <div className="mb-4">
          <Alert variant="error" message={serverError} />
        </div>
      ) : null}

      {successMessage ? (
        <div className="mb-4">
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
          type="email"
          autoComplete="email"
          placeholder="Email Address"
          aria-label="Email Address"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button
          type="submit"
          isLoading={isSubmitting}
          loadingText="Sending..."
        >
          Send Reset Link
        </Button>
      </form>

      <div className="mt-5 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-synt-primary transition-colors hover:text-synt-secondary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Signin
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
