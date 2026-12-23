import { NextFunction, Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { ApiSuccessResponse, AuthSessionResponse, PublicUser } from '../types/auth.types';
import {
  clearRefreshTokenCookie,
  REFRESH_TOKEN_COOKIE_NAME,
  setRefreshTokenCookie,
} from '../utils/cookies';
import { UnauthorizedError } from '../utils/errors';
import {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from '../validators/auth.validator';

function extractTenantDomain(req: Request): string {
  const headerDomain = req.headers['x-tenant-domain'];
  if (typeof headerDomain === 'string' && headerDomain.trim()) {
    return headerDomain.trim();
  }
  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.trim()) {
    return origin.trim();
  }
  return req.hostname;
}

export class AuthController {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = req.body as LoginInput;
      const { session, refreshToken } = await authService.login(
        body,
        extractTenantDomain(req)
      );

      setRefreshTokenCookie(res, refreshToken);

      const response: ApiSuccessResponse<AuthSessionResponse> = {
        success: true,
        message: 'Signed in successfully',
        data: session,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async refresh(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const rawRefreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME] as
        | string
        | undefined;
      const { session, refreshToken } = await authService.refreshSession(
        rawRefreshToken,
        extractTenantDomain(req)
      );

      setRefreshTokenCookie(res, refreshToken);

      const response: ApiSuccessResponse<AuthSessionResponse> = {
        success: true,
        message: 'Session refreshed successfully',
        data: session,
      };
      res.status(200).json(response);
    } catch (error) {
      clearRefreshTokenCookie(res);
      next(error);
    }
  }

  async logout(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const rawRefreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME] as
        | string
        | undefined;
      await authService.logout(rawRefreshToken);
      clearRefreshTokenCookie(res);

      const response: ApiSuccessResponse<null> = {
        success: true,
        message: 'Signed out successfully',
        data: null,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      const currentUser = await authService.getCurrentUser(req.user.id);
      const response: ApiSuccessResponse<{ user: PublicUser }> = {
        success: true,
        message: 'Authenticated user retrieved',
        data: { user: currentUser },
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      const body = req.body as UpdateProfileInput;
      const updatedUser = await authService.updateProfile(req.user.id, body);
      const response: ApiSuccessResponse<{ user: PublicUser }> = {
        success: true,
        message: 'Profile updated successfully',
        data: { user: updatedUser },
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async changePassword(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const body = req.body as ChangePasswordInput;
      await authService.changePassword(req.user.id, body);
      const response: ApiSuccessResponse<null> = {
        success: true,
        message: 'Password changed successfully',
        data: null,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async forgotPassword(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email } = req.body as ForgotPasswordInput;
      await authService.requestPasswordReset(email, extractTenantDomain(req));

      const response: ApiSuccessResponse<null> = {
        success: true,
        message:
          'If an active account exists for that email address, password reset instructions have been sent.',
        data: null,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async resetPassword(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const body = req.body as ResetPasswordInput;
      await authService.resetPassword(body);

      const response: ApiSuccessResponse<null> = {
        success: true,
        message:
          'Your password has been reset successfully. Please sign in with your new password.',
        data: null,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
