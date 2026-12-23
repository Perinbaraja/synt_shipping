import {
  ApiSuccessResponse,
  AuthSessionData,
  ForgotPasswordPayload,
  LoginCredentials,
  ResetPasswordPayload,
  User,
} from '../types/auth.types';
import { apiClient, setAccessToken } from './apiClient';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthSessionData> {
    const response = await apiClient.post<ApiSuccessResponse<AuthSessionData>>(
      '/auth/login',
      credentials
    );
    const session = response.data.data;
    setAccessToken(session.accessToken);
    return session;
  },

  async refresh(): Promise<AuthSessionData> {
    const response = await apiClient.post<ApiSuccessResponse<AuthSessionData>>(
      '/auth/refresh',
      {}
    );
    const session = response.data.data;
    setAccessToken(session.accessToken);
    return session;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post<ApiSuccessResponse<null>>('/auth/logout', {});
    } finally {
      setAccessToken(null);
    }
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<ApiSuccessResponse<{ user: User }>>(
      '/auth/me'
    );
    return response.data.data.user;
  },

  async updateProfile(payload: {
    firstName: string;
    lastName: string;
    dob?: string;
    designation?: string;
    email?: string;
    newPassword?: string;
    landline?: string;
    mobileCountryCode?: string;
    mobileNumber?: string;
  }): Promise<User> {
    const response = await apiClient.patch<ApiSuccessResponse<{ user: User }>>(
      '/auth/me',
      payload
    );
    return response.data.data.user;
  },

  async changePassword(payload: {
    oldPassword: string;
    newPassword: string;
  }): Promise<string> {
    const response = await apiClient.post<ApiSuccessResponse<null>>(
      '/auth/change-password',
      payload
    );
    return response.data.message;
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<string> {
    const response = await apiClient.post<ApiSuccessResponse<null>>(
      '/auth/forgot-password',
      payload
    );
    return response.data.message;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<string> {
    const response = await apiClient.post<ApiSuccessResponse<null>>(
      '/auth/reset-password',
      payload
    );
    return response.data.message;
  },
};
