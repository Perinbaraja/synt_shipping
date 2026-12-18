import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { SecurityIllustration } from '../../assets/SecurityIllustration';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { FormInput } from '../../components/ui/FormInput';
import { useAuth } from '../../hooks/useAuth';
import { useTenant } from '../../hooks/useTenant';
import { AuthLayout } from '../../layouts/AuthLayout';
import { getApiErrorMessage } from '../../utils/apiError';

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
  const { tenant } = useTenant();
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
      <div className="mb-6 text-center">
        <SecurityIllustration />
        <h2 className="mt-4 text-xl font-bold tracking-tight text-gray-900">
          Welcome back
        </h2>
        <p className="mt-1 text-xs text-gray-500">
          Sign in to access your {tenant?.name ?? 'SYNT SHIPPING'} workspace
        </p>
      </div>

      {serverError ? (
        <div className="mb-5">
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
          icon={Mail}
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <div>
          <FormInput
            icon={Lock}
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password?.message}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="rounded p-1 text-gray-400 transition-colors hover:text-gray-700 focus:outline-none focus:ring-1 focus:ring-synt-primary"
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

          <div className="mt-2 flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-synt-primary transition-colors hover:text-synt-secondary hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
        </div>

        <div className="pt-1">
          <Button type="submit" isLoading={isSubmitting} loadingText="Signing in...">
            Sign in
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Login;
