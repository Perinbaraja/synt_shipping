import './setupEnv';
import assert from 'node:assert/strict';
import { Server } from 'node:http';
import { AddressInfo } from 'node:net';
import test, { after, before, beforeEach } from 'node:test';
import bcrypt from 'bcrypt';
import { UserRole } from '@prisma/client';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';
import { mailService } from '../src/services/mail.service';
import { tenantService } from '../src/services/tenant.service';

interface MockUser {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface MockRefreshToken {
  id: string;
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

interface MockResetToken {
  id: string;
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

interface MockTenant {
  id: string;
  name: string;
  domain: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  primaryColor: string;
  createdAt: Date;
}

const usersStore = new Map<string, MockUser>();
const refreshTokensStore = new Map<string, MockRefreshToken>();
const resetTokensStore = new Map<string, MockResetToken>();
const tenantsStore = new Map<string, MockTenant>();

function setupPrismaMocks(): void {
  const userDelegate = prisma.user as unknown as Record<string, unknown>;
  userDelegate.findUnique = async (args: {
    where: {
      id?: string;
      tenantId_email?: { tenantId: string; email: string };
    };
  }) => {
    if (args.where.id) {
      return usersStore.get(args.where.id) ?? null;
    }
    if (args.where.tenantId_email) {
      const { tenantId, email } = args.where.tenantId_email;
      for (const u of usersStore.values()) {
        if (u.tenantId === tenantId && u.email === email) return u;
      }
    }
    return null;
  };
  userDelegate.update = async (args: {
    where: { id: string };
    data: Partial<MockUser>;
  }) => {
    const existing = usersStore.get(args.where.id);
    if (!existing) throw new Error('User not found');
    const updated = { ...existing, ...args.data, updatedAt: new Date() };
    usersStore.set(updated.id, updated);
    return updated;
  };

  const refreshDelegate = prisma.refreshToken as unknown as Record<
    string,
    unknown
  >;
  refreshDelegate.create = async (args: {
    data: {
      id: string;
      tokenHash: string;
      userId: string;
      expiresAt: Date;
    };
  }) => {
    const record: MockRefreshToken = {
      ...args.data,
      revokedAt: null,
      createdAt: new Date(),
    };
    refreshTokensStore.set(record.id, record);
    return record;
  };
  refreshDelegate.findUnique = async (args: {
    where: { id: string };
    include?: { user?: boolean };
  }) => {
    const record = refreshTokensStore.get(args.where.id);
    if (!record) return null;
    if (args.include?.user) {
      return { ...record, user: usersStore.get(record.userId) ?? null };
    }
    return record;
  };
  refreshDelegate.update = async (args: {
    where: { id: string };
    data: Partial<MockRefreshToken>;
  }) => {
    const existing = refreshTokensStore.get(args.where.id);
    if (!existing) throw new Error('RefreshToken not found');
    const updated = { ...existing, ...args.data };
    refreshTokensStore.set(updated.id, updated);
    return updated;
  };
  refreshDelegate.updateMany = async (args: {
    where: { tokenHash?: string; userId?: string; revokedAt?: null };
    data: { revokedAt: Date };
  }) => {
    let count = 0;
    for (const [id, token] of refreshTokensStore.entries()) {
      const matchHash =
        !args.where.tokenHash || token.tokenHash === args.where.tokenHash;
      const matchUser =
        !args.where.userId || token.userId === args.where.userId;
      const matchRevoked =
        args.where.revokedAt === undefined || token.revokedAt === null;
      if (matchHash && matchUser && matchRevoked) {
        refreshTokensStore.set(id, { ...token, revokedAt: args.data.revokedAt });
        count += 1;
      }
    }
    return { count };
  };

  const resetDelegate = prisma.passwordResetToken as unknown as Record<
    string,
    unknown
  >;
  resetDelegate.create = async (args: {
    data: { userId: string; tokenHash: string; expiresAt: Date };
  }) => {
    const record: MockResetToken = {
      id: `rst-${resetTokensStore.size + 1}`,
      ...args.data,
      usedAt: null,
      createdAt: new Date(),
    };
    resetTokensStore.set(record.id, record);
    return record;
  };
  resetDelegate.findUnique = async (args: {
    where: { tokenHash: string };
    include?: { user?: boolean };
  }) => {
    for (const record of resetTokensStore.values()) {
      if (record.tokenHash === args.where.tokenHash) {
        if (args.include?.user) {
          return { ...record, user: usersStore.get(record.userId) ?? null };
        }
        return record;
      }
    }
    return null;
  };
  resetDelegate.update = async (args: {
    where: { id: string };
    data: Partial<MockResetToken>;
  }) => {
    const existing = resetTokensStore.get(args.where.id);
    if (!existing) throw new Error('ResetToken not found');
    const updated = { ...existing, ...args.data };
    resetTokensStore.set(updated.id, updated);
    return updated;
  };
  resetDelegate.updateMany = async (args: {
    where: { userId?: string; usedAt?: null };
    data: { usedAt: Date };
  }) => {
    let count = 0;
    for (const [id, token] of resetTokensStore.entries()) {
      const matchUser =
        !args.where.userId || token.userId === args.where.userId;
      const matchUsed = args.where.usedAt === undefined || token.usedAt === null;
      if (matchUser && matchUsed) {
        resetTokensStore.set(id, { ...token, usedAt: args.data.usedAt });
        count += 1;
      }
    }
    return { count };
  };

  (prisma as unknown as Record<string, unknown>).$transaction = async (
    operations: Promise<unknown>[]
  ) => Promise.all(operations);

  const tenantDelegate = prisma.tenant as unknown as Record<string, unknown>;
  tenantDelegate.findUnique = async (args: {
    where: { domain: string };
    select?: Record<string, boolean>;
  }) => {
    for (const t of tenantsStore.values()) {
      if (t.domain === args.where.domain) {
        return t;
      }
    }
    return null;
  };
}

let server: Server;
let baseUrl: string;

before(async () => {
  setupPrismaMocks();
  const app = createApp();
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

beforeEach(async () => {
  usersStore.clear();
  refreshTokensStore.clear();
  resetTokensStore.clear();
  tenantsStore.clear();
  tenantService.clearCorsCache();

  tenantsStore.set('tenant-acme', {
    id: 'tenant-acme',
    name: 'Acme Logistics',
    domain: 'acme.localhost',
    logoUrl: 'https://placehold.co/180x56',
    faviconUrl: 'https://placehold.co/32x32',
    primaryColor: '#0f766e',
    createdAt: new Date(),
  });
  tenantsStore.set('tenant-globex', {
    id: 'tenant-globex',
    name: 'Globex Cargo',
    domain: 'globex.localhost',
    logoUrl: 'https://placehold.co/180x56',
    faviconUrl: 'https://placehold.co/32x32',
    primaryColor: '#7c3aed',
    createdAt: new Date(),
  });

  const passwordHash = await bcrypt.hash('SecretPass123!', 4);
  usersStore.set('user-active-1', {
    id: 'user-active-1',
    tenantId: 'tenant-acme',
    name: 'SYNT Operator',
    email: 'operator@syntshipping.com',
    passwordHash,
    role: UserRole.OPERATOR,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  usersStore.set('user-inactive-1', {
    id: 'user-inactive-1',
    tenantId: 'tenant-acme',
    name: 'Inactive User',
    email: 'inactive@syntshipping.com',
    passwordHash,
    role: UserRole.VIEWER,
    isActive: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
});

test('GET /health returns 200 OK', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = (await res.json()) as {
    success: boolean;
    data: { status: string };
  };
  assert.equal(body.success, true);
  assert.equal(body.data.status, 'ok');
});

test('GET /docs.json returns OpenAPI 3.0 spec', async () => {
  const res = await fetch(`${baseUrl}/docs.json`);
  assert.equal(res.status, 200);
  const spec = (await res.json()) as {
    openapi: string;
    info: { title: string };
    paths: Record<string, unknown>;
  };
  assert.equal(spec.openapi, '3.0.3');
  assert.equal(spec.info.title, 'SYNT SHIPPING API');
  assert.ok('/auth/login' in spec.paths);
});

test('POST /auth/login validates input, rejects bad credentials, and isolates tenants', async () => {
  const badInputRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-Domain': 'acme.localhost',
    },
    body: JSON.stringify({ email: 'not-an-email', password: '' }),
  });
  assert.equal(badInputRes.status, 400);

  const wrongPasswordRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-Domain': 'acme.localhost',
    },
    body: JSON.stringify({
      email: 'operator@syntshipping.com',
      password: 'WrongPassword!',
    }),
  });
  assert.equal(wrongPasswordRes.status, 401);

  const wrongTenantRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-Domain': 'globex.localhost',
    },
    body: JSON.stringify({
      email: 'operator@syntshipping.com',
      password: 'SecretPass123!',
    }),
  });
  assert.equal(wrongTenantRes.status, 401);

  const inactiveRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-Domain': 'acme.localhost',
    },
    body: JSON.stringify({
      email: 'inactive@syntshipping.com',
      password: 'SecretPass123!',
    }),
  });
  assert.equal(inactiveRes.status, 403);
});

test('Full auth lifecycle: login -> /me -> /refresh -> /logout', async () => {
  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-Domain': 'acme.localhost',
    },
    body: JSON.stringify({
      email: 'operator@syntshipping.com',
      password: 'SecretPass123!',
    }),
  });
  assert.equal(loginRes.status, 200);

  const setCookieHeader = loginRes.headers.get('set-cookie');
  assert.ok(setCookieHeader, 'Expected refresh cookie to be set');
  assert.match(setCookieHeader, /synt_refresh_token=/);
  assert.match(setCookieHeader, /HttpOnly/i);

  const loginBody = (await loginRes.json()) as {
    success: boolean;
    data: {
      accessToken: string;
      user: Record<string, unknown>;
    };
  };
  assert.equal(loginBody.success, true);
  assert.ok(loginBody.data.accessToken);
  assert.equal(loginBody.data.user.email, 'operator@syntshipping.com');
  assert.equal('passwordHash' in loginBody.data.user, false);

  const cookiePair = setCookieHeader.split(';')[0] ?? '';

  // Access protected /me route
  const meUnauthorized = await fetch(`${baseUrl}/auth/me`);
  assert.equal(meUnauthorized.status, 401);

  const meRes = await fetch(`${baseUrl}/auth/me`, {
    headers: { Authorization: `Bearer ${loginBody.data.accessToken}` },
  });
  assert.equal(meRes.status, 200);

  // Cross-tenant refresh must fail with 401
  const wrongTenantRefreshRes = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: {
      Cookie: cookiePair,
      'X-Tenant-Domain': 'globex.localhost',
    },
  });
  assert.equal(wrongTenantRefreshRes.status, 401);

  // Refresh session rotates token
  const refreshRes = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: {
      Cookie: cookiePair,
      'X-Tenant-Domain': 'acme.localhost',
    },
  });
  assert.equal(refreshRes.status, 200);
  const rotatedCookieHeader = refreshRes.headers.get('set-cookie') ?? '';
  const rotatedCookiePair = rotatedCookieHeader.split(';')[0] ?? '';
  assert.ok(rotatedCookiePair);
  assert.notEqual(rotatedCookiePair, cookiePair);

  // Reusing old revoked refresh token must fail
  const reuseRes = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: {
      Cookie: cookiePair,
      'X-Tenant-Domain': 'acme.localhost',
    },
  });
  assert.equal(reuseRes.status, 401);

  // Logout revokes active refresh token
  const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
    method: 'POST',
    headers: { Cookie: rotatedCookiePair },
  });
  assert.equal(logoutRes.status, 200);

  const afterLogoutRefresh = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: {
      Cookie: rotatedCookiePair,
      'X-Tenant-Domain': 'acme.localhost',
    },
  });
  assert.equal(afterLogoutRefresh.status, 401);
});

test('POST /auth/forgot-password and POST /auth/reset-password update password and revoke tokens', async () => {
  let capturedResetUrl = '';
  const originalSend = mailService.sendPasswordResetEmail.bind(mailService);
  mailService.sendPasswordResetEmail = async (params) => {
    capturedResetUrl = params.resetUrl;
    await originalSend(params);
  };

  try {
    const forgotRes = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Domain': 'acme.localhost',
      },
      body: JSON.stringify({ email: 'operator@syntshipping.com' }),
    });
    assert.equal(forgotRes.status, 200);
    assert.equal(resetTokensStore.size, 1);

    const token = new URL(capturedResetUrl).searchParams.get('token');
    assert.ok(token);

    const resetRes = await fetch(`${baseUrl}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password: 'NewSecurePassword!99' }),
    });
    assert.equal(resetRes.status, 200);

    // Old password must now fail; new password must succeed.
    const oldLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Domain': 'acme.localhost',
      },
      body: JSON.stringify({
        email: 'operator@syntshipping.com',
        password: 'SecretPass123!',
      }),
    });
    assert.equal(oldLoginRes.status, 401);

    const newLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Domain': 'acme.localhost',
      },
      body: JSON.stringify({
        email: 'operator@syntshipping.com',
        password: 'NewSecurePassword!99',
      }),
    });
    assert.equal(newLoginRes.status, 200);
  } finally {
    mailService.sendPasswordResetEmail = originalSend;
  }
});

test('GET /public/tenant-config normalizes domain and returns 404 when unknown', async () => {
  const okRes = await fetch(
    `${baseUrl}/public/tenant-config?domain=ACME.LOCALHOST:5173`
  );
  assert.equal(okRes.status, 200);
  const okBody = (await okRes.json()) as {
    success: boolean;
    data: { id: string; name: string; primaryColor: string };
  };
  assert.equal(okBody.success, true);
  assert.equal(okBody.data.name, 'Acme Logistics');
  assert.equal(okBody.data.primaryColor, '#0f766e');

  const notFoundRes = await fetch(
    `${baseUrl}/public/tenant-config?domain=unknown.example.com`
  );
  assert.equal(notFoundRes.status, 404);
});
