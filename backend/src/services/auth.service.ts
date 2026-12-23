import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { AuthSessionResponse, PublicUser } from '../types/auth.types';
import {
  BadRequestError,
  ForbiddenError,
  UnauthorizedError,
} from '../utils/errors';
import {
  generateSecureToken,
  hashToken,
  parseDurationToMs,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt';
import { toPublicUser } from '../utils/userMapper';
import { invalidateAuthUserCache } from '../middleware/auth.middleware';
import {
  ChangePasswordInput,
  LoginInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from '../validators/auth.validator';
import { mailService } from './mail.service';
import { tenantService } from './tenant.service';

const BCRYPT_SALT_ROUNDS = 12;
const PASSWORD_RESET_TTL_MINUTES = 15;
// Precomputed bcrypt hash used when a user is not found to reduce timing differences.
const DUMMY_BCRYPT_HASH =
  '$2b$12$C6UzMDM.H6dfI/f/IKcEeO6V2n2vM2w9Q0X1H3r9e4iJ0K7d5dQ5W';

interface SessionWithRefreshCookie {
  session: AuthSessionResponse;
  refreshToken: string;
}

class AuthService {
  async login(
    input: LoginInput,
    rawDomain: string
  ): Promise<SessionWithRefreshCookie> {
    const tenant = await tenantService.getTenantConfigByDomain(rawDomain);

    const user = await prisma.user.findUnique({
      where: {
        tenantId_email: {
          tenantId: tenant.id,
          email: input.email,
        },
      },
    });

    if (!user) {
      await bcrypt.compare(input.password, DUMMY_BCRYPT_HASH);
      throw new UnauthorizedError(
        'Invalid email or password',
        'INVALID_CREDENTIALS'
      );
    }

    const passwordMatches = await bcrypt.compare(
      input.password,
      user.passwordHash
    );
    if (!passwordMatches) {
      throw new UnauthorizedError(
        'Invalid email or password',
        'INVALID_CREDENTIALS'
      );
    }

    if (!user.isActive) {
      throw new ForbiddenError(
        'Your account is inactive. Please contact an administrator.',
        'ACCOUNT_INACTIVE'
      );
    }

    return this.createSession(toPublicUser(user));
  }

  async refreshSession(
    rawRefreshToken: string | undefined,
    rawDomain?: string
  ): Promise<SessionWithRefreshCookie> {
    if (!rawRefreshToken) {
      throw new UnauthorizedError(
        'Refresh token is missing',
        'REFRESH_TOKEN_MISSING'
      );
    }

    let payload;
    try {
      payload = verifyRefreshToken(rawRefreshToken);
    } catch {
      throw new UnauthorizedError(
        'Invalid or expired refresh token',
        'REFRESH_TOKEN_INVALID'
      );
    }

    const tokenHash = hashToken(rawRefreshToken);
    const storedToken = await prisma.refreshToken.findUnique({
      where: { id: payload.jti },
      include: { user: true },
    });

    if (
      !storedToken ||
      storedToken.tokenHash !== tokenHash ||
      storedToken.revokedAt !== null ||
      storedToken.expiresAt <= new Date()
    ) {
      throw new UnauthorizedError(
        'Refresh session has expired or been revoked',
        'REFRESH_TOKEN_REVOKED'
      );
    }

    if (!storedToken.user.isActive) {
      throw new ForbiddenError(
        'Your account is inactive. Please contact an administrator.',
        'ACCOUNT_INACTIVE'
      );
    }

    if (rawDomain) {
      const tenant = await tenantService.getTenantConfigByDomain(rawDomain);
      if (storedToken.user.tenantId !== tenant.id) {
        throw new UnauthorizedError(
          'Session does not belong to this tenant domain',
          'TENANT_MISMATCH'
        );
      }
    }

    // Rotate refresh token: revoke the used token and issue a fresh pair.
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });

    return this.createSession(toPublicUser(storedToken.user));
  }

  async logout(rawRefreshToken: string | undefined): Promise<void> {
    if (!rawRefreshToken) {
      return;
    }

    const tokenHash = hashToken(rawRefreshToken);
    await prisma.refreshToken.updateMany({
      where: {
        tokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  async getCurrentUser(userId: string): Promise<PublicUser> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedError(
        'User account is unavailable or inactive',
        'ACCOUNT_INACTIVE'
      );
    }

    return toPublicUser(user);
  }

  async updateProfile(
    userId: string,
    input: UpdateProfileInput
  ): Promise<PublicUser> {
    const existing = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!existing || !existing.isActive) {
      throw new UnauthorizedError(
        'User account is unavailable or inactive',
        'ACCOUNT_INACTIVE'
      );
    }

    const fullName = [input.firstName.trim(), input.lastName.trim()]
      .filter(Boolean)
      .join(' ');

    if (input.email && input.email !== existing.email) {
      const duplicate = await prisma.user.findUnique({
        where: {
          tenantId_email: {
            tenantId: existing.tenantId,
            email: input.email,
          },
        },
        select: { id: true },
      });
      if (duplicate && duplicate.id !== userId) {
        throw new BadRequestError(
          'This email address is already in use by another account.',
          'EMAIL_ALREADY_EXISTS'
        );
      }
    }

    const passwordHash =
      input.newPassword && input.newPassword.trim()
        ? await bcrypt.hash(input.newPassword, BCRYPT_SALT_ROUNDS)
        : undefined;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        name: fullName,
        dob: input.dob,
        designation: input.designation,
        landline: input.landline,
        mobileCountryCode: input.mobileCountryCode || '+91',
        mobileNumber: input.mobileNumber,
        ...(input.email ? { email: input.email } : {}),
        ...(passwordHash ? { passwordHash } : {}),
      },
    });

    invalidateAuthUserCache(userId);
    return toPublicUser(updated);
  }

  async changePassword(
    userId: string,
    input: ChangePasswordInput
  ): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedError(
        'User account is unavailable or inactive',
        'ACCOUNT_INACTIVE'
      );
    }

    const matches = await bcrypt.compare(input.oldPassword, user.passwordHash);
    if (!matches) {
      throw new BadRequestError(
        'Current password is incorrect.',
        'INVALID_OLD_PASSWORD'
      );
    }

    const passwordHash = await bcrypt.hash(
      input.newPassword,
      BCRYPT_SALT_ROUNDS
    );
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
    invalidateAuthUserCache(userId);
  }

  async requestPasswordReset(email: string, rawDomain: string): Promise<void> {
    const tenant = await tenantService.getTenantConfigByDomain(rawDomain);

    const user = await prisma.user.findUnique({
      where: {
        tenantId_email: {
          tenantId: tenant.id,
          email,
        },
      },
    });

    if (!user || !user.isActive) {
      return;
    }

    const rawToken = generateSecureToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(
      Date.now() + PASSWORD_RESET_TTL_MINUTES * 60 * 1000
    );

    await prisma.$transaction([
      prisma.passwordResetToken.updateMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
        data: {
          usedAt: new Date(),
        },
      }),
      prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      }),
    ]);

    const resetUrl = `${env.FRONTEND_URL.replace(/\/$/, '')}/reset-password?token=${rawToken}`;

    await mailService.sendPasswordResetEmail({
      toEmail: user.email,
      recipientName: user.name,
      resetUrl,
      expiresInMinutes: PASSWORD_RESET_TTL_MINUTES,
    });
  }

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    const tokenHash = hashToken(input.token);
    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !resetRecord ||
      resetRecord.usedAt !== null ||
      resetRecord.expiresAt <= new Date()
    ) {
      throw new BadRequestError(
        'Password reset token is invalid or has expired.',
        'INVALID_RESET_TOKEN'
      );
    }

    if (!resetRecord.user.isActive) {
      throw new ForbiddenError(
        'Your account is inactive. Please contact an administrator.',
        'ACCOUNT_INACTIVE'
      );
    }

    const newPasswordHash = await bcrypt.hash(
      input.password,
      BCRYPT_SALT_ROUNDS
    );
    const now = new Date();

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash: newPasswordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { usedAt: now },
      }),
      prisma.refreshToken.updateMany({
        where: {
          userId: resetRecord.userId,
          revokedAt: null,
        },
        data: { revokedAt: now },
      }),
    ]);
  }

  private async createSession(
    user: PublicUser
  ): Promise<SessionWithRefreshCookie> {
    const tokenId = crypto.randomUUID();
    const accessToken = signAccessToken({
      sub: user.id,
      tenantId: user.tenantId,
      email: user.email,
      role: user.role,
    });
    const refreshToken = signRefreshToken({
      sub: user.id,
      jti: tokenId,
    });

    const refreshExpiresAt = new Date(
      Date.now() + parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN)
    );

    await prisma.refreshToken.create({
      data: {
        id: tokenId,
        tokenHash: hashToken(refreshToken),
        userId: user.id,
        expiresAt: refreshExpiresAt,
      },
    });

    return {
      session: {
        user,
        accessToken,
      },
      refreshToken,
    };
  }
}

export const authService = new AuthService();
