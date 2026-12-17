import axios from 'axios';
import { ApiErrorResponse } from '../types/auth.types';

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const serverMessage = error.response?.data?.message;
    if (serverMessage) {
      return serverMessage;
    }

    if (error.code === 'ERR_NETWORK') {
      return 'Unable to connect to the server. Please verify the API is running.';
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
