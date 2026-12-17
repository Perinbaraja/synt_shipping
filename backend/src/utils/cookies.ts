import { CookieOptions, Response } from 'express';
import { env } from '../config/env';
import { parseDurationToMs } from './jwt';

export const REFRESH_TOKEN_COOKIE_NAME = 'synt_refresh_token';

function buildRefreshCookieOptions(): CookieOptions {
  const isProduction = env.NODE_ENV === 'production';
  const sameSite = env.COOKIE_SAME_SITE ?? (isProduction ? 'none' : 'lax');
  const secure = env.COOKIE_SECURE || isProduction || sameSite === 'none';

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: `${env.API_PREFIX}/auth`,
    maxAge: parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN),
  };
}

export function setRefreshTokenCookie(res: Response, token: string): void {
  res.cookie(REFRESH_TOKEN_COOKIE_NAME, token, buildRefreshCookieOptions());
}

export function clearRefreshTokenCookie(res: Response): void {
  const { maxAge: _ignored, ...clearOptions } = buildRefreshCookieOptions();
  res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, clearOptions);
}
