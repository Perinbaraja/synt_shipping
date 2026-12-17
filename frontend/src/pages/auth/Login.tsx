import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { SecurityIllustration } from '../../assets/SecurityIllustration';
import { StoreBadges } from '../../assets/StoreBadges';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { FormInput } from '../../components/ui/FormInput';
import { useAuth } from '../../hooks/useAuth';
import { AuthLayout } from '../../layouts/AuthLayout';
import { getApiErrorMessage } from '../../utils/apiError';
import { appEnv } from '../../utils/env';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email Address is required')
    .email('Please enter a valid email address'),
  password: z.string().min(1, 'User Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LocationState {
  from?: {
    pathname?: string;
  };
}

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues): Promise<void> => {
    if (isSubmitting) {
      return;
    }

    setServerError(null);
    try {
      await login({
        email: values.email.trim(),
        password: values.password,
      });

      const state = location.state as LocationState | null;
      const redirectTo = state?.from?.pathname || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (error: unknown) {
      setServerError(
        getApiErrorMessage(error, 'Unable to sign in. Please check your credentials.')
      );
    }
  };

  return (
    <AuthLayout>
      <div className="mb-6">
        <SecurityIllustration />
      </div>

      {serverError ? (
        <div className="mb-4">
          <Alert variant="error" message={serverError} />
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4"
        aria-label="Sign in form"
      >
        <FormInput
          icon={User}
          type="email"
          autoComplete="email"
          placeholder="Email Address"
          aria-label="Email Address"
          error={errors.email?.message}
          {...register('email')}
        />

        <FormInput
          icon={Lock}
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="User Password"
          aria-label="User Password"
          error={errors.password?.message}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="rounded p-1 text-gray-400 transition-colors hover:text-synt-grey focus:outline-none focus:ring-1 focus:ring-synt-primary"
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

        <div className="pt-1">
          <Button type="submit" isLoading={isSubmitting} loadingText="Signing in...">
            Signin
          </Button>
        </div>
      </form>

      <div className="mt-4 flex items-center justify-between text-xs font-medium">
        <Link
          to="/forgot-password"
          className="text-synt-primary transition-colors hover:text-synt-secondary hover:underline"
        >
          Forgot Password?
        </Link>

        <a
          href={appEnv.anydeskUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-synt-primary transition-colors hover:text-synt-secondary hover:underline"
        >
          AnyDesk
        </a>
      </div>

      <StoreBadges />
    </AuthLayout>
  );
};

export default Login;
