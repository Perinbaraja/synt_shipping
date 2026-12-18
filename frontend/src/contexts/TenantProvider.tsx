import React, { useEffect } from 'react';
import axios from 'axios';
import { Globe, Loader2 } from 'lucide-react';
import { useTenant } from '../hooks/useTenant';

function hexToRgbChannels(hex: string): string | null {
  const normalized = hex.trim().replace(/^#/, '');
  const fullHex =
    normalized.length === 3
      ? normalized
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(fullHex)) {
    return null;
  }

  const r = Number.parseInt(fullHex.slice(0, 2), 16);
  const g = Number.parseInt(fullHex.slice(2, 4), 16);
  const b = Number.parseInt(fullHex.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

function updateFavicon(faviconUrl: string): void {
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = faviconUrl;
}

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { tenant, domain, isLoading, isError, error } = useTenant();

  useEffect(() => {
    if (!tenant) {
      return;
    }

    document.title = tenant.name;
    document.documentElement.style.setProperty(
      '--primary-color',
      tenant.primaryColor
    );

    const rgbChannels = hexToRgbChannels(tenant.primaryColor);
    if (rgbChannels) {
      document.documentElement.style.setProperty(
        '--primary-color-rgb',
        rgbChannels
      );
    }

    if (tenant.faviconUrl) {
      updateFavicon(tenant.faviconUrl);
    }
  }, [tenant]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4">
        <Loader2
          className="h-8 w-8 animate-spin text-synt-primary"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-gray-500">
          Loading workspace configuration...
        </p>
      </div>
    );
  }

  if (isError || !tenant) {
    const isNotFound =
      axios.isAxiosError(error) && error.response?.status === 404;

    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <Globe className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-gray-900">
            Domain Not Found
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            {isNotFound
              ? `No organization is configured for "${domain}".`
              : `Unable to load tenant configuration for "${domain}".`}
          </p>
          <p className="mt-4 text-xs text-gray-400">
            Verify your custom domain DNS or contact your platform administrator.
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
};
