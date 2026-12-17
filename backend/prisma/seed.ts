import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();
const BCRYPT_SALT_ROUNDS = 12;

async function seedTenants(): Promise<void> {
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
    console.info(`Seeded tenant: ${record.name} (${record.domain})`);
  }
}

async function seedAdminUser(): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || 'SYNT Admin';

  if (!email || !password) {
    throw new Error(
      'SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in the environment before running the seed script.'
    );
  }

  if (password.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters long.');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      role: UserRole.ADMIN,
      isActive: true,
    },
    create: {
      name,
      email,
      passwordHash,
      role: UserRole.ADMIN,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  console.info(`Seeded initial admin user: ${admin.email} (${admin.id})`);
}

async function main(): Promise<void> {
  await seedTenants();
  await seedAdminUser();
}

main()
  .catch((error: unknown) => {
    console.error('Database seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
