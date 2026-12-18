import { appEnv } from './env';

export function resolveTenantDomain(): string {
  const hostname = window.location.hostname.trim().toLowerCase();
  if (hostname === 'localhost' && appEnv.devDomain) {
    return appEnv.devDomain.trim().toLowerCase();
  }
  return hostname;
}
