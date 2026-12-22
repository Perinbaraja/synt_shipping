import { z } from 'zod';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PIN_CODE_REGEX = /^[A-Za-z0-9\s-]{4,10}$/;

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return !trimmed || EMAIL_REGEX.test(trimmed);
}

export function isValidMobile(value: string, countryCode?: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (!/^[0-9+\s()-]+$/.test(trimmed)) return false;
  const digits = digitsOnly(trimmed);
  const code = (countryCode ?? '+91').trim() || '+91';
  if (code === '+91') {
    return digits.length === 10;
  }
  return digits.length >= 7 && digits.length <= 15;
}

export function getMobileError(value: string, countryCode?: string): string | null {
  const code = (countryCode ?? '+91').trim() || '+91';
  if (isValidMobile(value, code)) return null;
  return code === '+91'
    ? 'Enter a valid 10-digit mobile number'
    : 'Mobile number must contain 7 to 15 digits';
}

export function isValidLandline(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (!/^[0-9+\s()-]+$/.test(trimmed)) return false;
  const digits = digitsOnly(trimmed);
  return digits.length >= 6 && digits.length <= 15;
}

export function isValidPinCode(value: string): boolean {
  const trimmed = value.trim();
  return !trimmed || PIN_CODE_REGEX.test(trimmed);
}

export const optionalEmailSchema = z
  .string()
  .trim()
  .refine(isValidEmail, 'Please enter a valid email address');

export const optionalMobileSchema = z
  .string()
  .trim()
  .refine(
    isValidMobile,
    'Mobile number must contain 7 to 15 digits'
  );

export const optionalLandlineSchema = z
  .string()
  .trim()
  .refine(
    isValidLandline,
    'Landline must contain 6 to 15 digits'
  );

export const optionalPinCodeSchema = z
  .string()
  .trim()
  .refine(
    isValidPinCode,
    'PIN / Postal code must be 4 to 10 characters'
  );
