import { User } from '@prisma/client';
import { PublicUser } from '../types/auth.types';

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    tenantId: user.tenantId,
    name: user.name,
    email: user.email,
    dob: user.dob,
    designation: user.designation,
    landline: user.landline,
    mobileCountryCode: user.mobileCountryCode,
    mobileNumber: user.mobileNumber,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
