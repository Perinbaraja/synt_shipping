import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email address is required' })
    .trim()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address')
    .transform((value) => value.toLowerCase()),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: 'Email address is required' })
    .trim()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address')
    .transform((value) => value.toLowerCase()),
});

export const resetPasswordSchema = z.object({
  token: z
    .string({ required_error: 'Reset token is required' })
    .trim()
    .min(1, 'Reset token is required'),
  password: z
    .string({ required_error: 'New password is required' })
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password must not exceed 128 characters'),
});

export const updateProfileSchema = z.object({
  firstName: z
    .string({ required_error: 'First name is required' })
    .trim()
    .min(1, 'First name is required')
    .max(80, 'First name is too long'),
  lastName: z
    .string()
    .trim()
    .max(80, 'Last name is too long')
    .default(''),
  dob: z.string().trim().max(30).default(''),
  designation: z.string().trim().max(80).default(''),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .transform((v) => v.toLowerCase())
    .optional(),
  newPassword: z
    .string()
    .refine(
      (v) => !v || v.length >= 8,
      'Password must be at least 8 characters long'
    )
    .optional(),
  landline: z.string().trim().max(30).default(''),
  mobileCountryCode: z.string().trim().max(10).default('+91'),
  mobileNumber: z.string().trim().max(30).default(''),
});

export const changePasswordSchema = z.object({
  oldPassword: z
    .string({ required_error: 'Old password is required' })
    .min(1, 'Old password is required'),
  newPassword: z
    .string({ required_error: 'New password is required' })
    .min(8, 'New password must be at least 8 characters long')
    .max(128, 'Password must not exceed 128 characters'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
