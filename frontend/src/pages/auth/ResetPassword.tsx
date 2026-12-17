import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { SecurityIllustration } from '../../assets/SecurityIllustration';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { FormInput } from '../../components/ui/FormInput';
import { useResetPasswordMutation } from '../../hooks/useAuthQueries';
import { AuthLayout } from '../../layouts/AuthLayout';
import { getApiErrorMessage } from '../../utils/apiError';

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .max(128, 'Password must not exceed 128 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const resetPasswordMutation = useResetPasswordMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: ResetPasswordValues): Promise<void> => {
    if (isSubmitting || !token) {
      return;
    }

    setServerError(null);
    setSuccessMessage(null);

    try {
      const message = await resetPasswordMutation.mutateAsync({
        token,
        password: values.password,
      });
      setSuccessMessage(message);
    } catch (error: unknown) {
      setServerError(
        getApiErrorMessage(error, 'Unable to reset password. Please try again.')
      );
    }
  };

  return (
    <AuthLayout>
      <div className="mb-6 text-center">
        <SecurityIllustration />
        <h2 className="mt-4 text-xl font-bold tracking-tight text-gray-900">
          Set a new password
        </h2>
        <p className="mt-1 text-xs text-gray-500">
          Choose a strong password for your SYNT SHIPPING account.
        </p>
      </div>

      {!token ? (
        <div className="mb-5">
          <Alert
            variant="error"
            message="Reset token is missing or invalid. Please request a new password reset link."
          />
        </div>
      ) : null}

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

      {token && !successMessage ? (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
          aria-label="Reset password form"
        >
          <FormInput
            icon={Lock}
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            error={errors.password?.message}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="rounded p-1 text-gray-400 transition-colors hover:text-gray-700"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            }
            {...register('password')}
          />

          <FormInput
            icon={Lock}
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <div className="pt-1">
            <Button
              type="submit"
              isLoading={isSubmitting}
              loadingText="Updating password..."
            >
              Update Password
            </Button>
          </div>
        </form>
      ) : null}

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

export default ResetPassword;
