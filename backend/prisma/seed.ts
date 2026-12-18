import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();
const BCRYPT_SALT_ROUNDS = 12;

async function seedTenants(): Promise<Map<string, string>> {
  const sampleTenants = [
    {
      name: 'SYNT SHIPPING',
      domain: 'localhost',
      logoUrl: '/assets/synt-cloud-logo.svg',
      faviconUrl: '/assets/synt-cloud-logo.svg',
      primaryColor: '#2D70B8',
    },
    {
      name: 'Acme Logistics',
      domain: 'acme.localhost',
      logoUrl: 'https://placehold.co/180x56/0f766e/ffffff?text=ACME+FREIGHT',
      faviconUrl: 'https://placehold.co/32x32/0f766e/ffffff?text=A',
      primaryColor: '#0f766e',
    },
    {
      name: 'Globex Cargo',
      domain: 'globex.localhost',
      logoUrl: 'https://placehold.co/180x56/7c3aed/ffffff?text=GLOBEX+CARGO',
      faviconUrl: 'https://placehold.co/32x32/7c3aed/ffffff?text=G',
      primaryColor: '#7c3aed',
    },
  ];

  const tenantIdsByDomain = new Map<string, string>();

  for (const tenant of sampleTenants) {
    const record = await prisma.tenant.upsert({
      where: { domain: tenant.domain },
      update: {
        name: tenant.name,
        logoUrl: tenant.logoUrl,
        faviconUrl: tenant.faviconUrl,
        primaryColor: tenant.primaryColor,
      },
      create: tenant,
      select: { id: true, name: true, domain: true },
    });
    tenantIdsByDomain.set(record.domain, record.id);
    console.info(`Seeded tenant: ${record.name} (${record.domain})`);
  }

  return tenantIdsByDomain;
}

async function upsertTenantUser(params: {
  tenantId: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<void> {
  const passwordHash = await bcrypt.hash(params.password, BCRYPT_SALT_ROUNDS);
  const email = params.email.trim().toLowerCase();

  const user = await prisma.user.upsert({
    where: {
      tenantId_email: {
        tenantId: params.tenantId,
        email,
      },
    },
    update: {
      name: params.name,
      passwordHash,
      role: params.role,
      isActive: true,
    },
    create: {
      tenantId: params.tenantId,
      name: params.name,
      email,
      passwordHash,
      role: params.role,
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      role: true,
      tenantId: true,
    },
  });

  console.info(
    `Seeded user: ${user.email} (${user.role}) for tenant ${user.tenantId}`
  );
}

async function seedUsers(tenantIdsByDomain: Map<string, string>): Promise<void> {
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminName = process.env.SEED_ADMIN_NAME?.trim() || 'SYNT Admin';

  if (!adminEmail || !adminPassword) {
    throw new Error(
      'SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in the environment before running the seed script.'
    );
  }

  if (adminPassword.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters long.');
  }

  const defaultTenantId = tenantIdsByDomain.get('localhost');
  const acmeTenantId = tenantIdsByDomain.get('acme.localhost');
  const globexTenantId = tenantIdsByDomain.get('globex.localhost');

  if (!defaultTenantId || !acmeTenantId || !globexTenantId) {
    throw new Error('Expected sample tenants were not created.');
  }

  await upsertTenantUser({
    tenantId: defaultTenantId,
    name: adminName,
    email: adminEmail,
    password: adminPassword,
    role: UserRole.ADMIN,
  });

  await upsertTenantUser({
    tenantId: acmeTenantId,
    name: 'Acme Admin',
    email: 'acme.admin@syntshipping.com',
    password: adminPassword,
    role: UserRole.ADMIN,
  });

  await upsertTenantUser({
    tenantId: globexTenantId,
    name: 'Globex Operator',
    email: 'globex.user@syntshipping.com',
    password: adminPassword,
    role: UserRole.OPERATOR,
  });
}

async function main(): Promise<void> {
  const tenantIdsByDomain = await seedTenants();
  await seedUsers(tenantIdsByDomain);
}

main()
  .catch((error: unknown) => {
    console.error('Database seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
