import { UserRole } from '@prisma/client';

export interface PublicUser {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  dob: string;
  designation: string;
  landline: string;
  mobileCountryCode: string;
  mobileNumber: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AccessTokenPayload {
  sub: string;
  tenantId: string;
  email: string;
  role: UserRole;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  type: 'refresh';
}

export interface AuthSessionResponse {
  user: PublicUser;
  accessToken: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code: string;
  errors?: Record<string, string[]>;
}
