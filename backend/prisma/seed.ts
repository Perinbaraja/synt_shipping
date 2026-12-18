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
      name: 'SYNT SHIPPING',
      domain: 'synt-shipping-frontend.vercel.app',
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
      name: 'Acme Logistics',
      domain: 'synt-acme.vercel.app',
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
    {
      name: 'Globex Cargo',
      domain: 'synt-globex.vercel.app',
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

  const userTargets = [
    {
      domain: 'localhost',
      name: adminName,
      email: adminEmail,
      role: UserRole.ADMIN,
    },
    {
      domain: 'synt-shipping-frontend.vercel.app',
      name: adminName,
      email: adminEmail,
      role: UserRole.ADMIN,
    },
    {
      domain: 'acme.localhost',
      name: 'Acme Admin',
      email: 'acme.admin@syntshipping.com',
      role: UserRole.ADMIN,
    },
    {
      domain: 'synt-acme.vercel.app',
      name: 'Acme Admin',
      email: 'acme.admin@syntshipping.com',
      role: UserRole.ADMIN,
    },
    {
      domain: 'globex.localhost',
      name: 'Globex Operator',
      email: 'globex.user@syntshipping.com',
      role: UserRole.OPERATOR,
    },
    {
      domain: 'synt-globex.vercel.app',
      name: 'Globex Operator',
      email: 'globex.user@syntshipping.com',
      role: UserRole.OPERATOR,
    },
  ];

  for (const target of userTargets) {
    const tenantId = tenantIdsByDomain.get(target.domain);
    if (!tenantId) {
      throw new Error(`Expected tenant ${target.domain} was not created.`);
    }
    await upsertTenantUser({
      tenantId,
      name: target.name,
      email: target.email,
      password: adminPassword,
      role: target.role,
    });
  }
}

async function seedSalesData(tenantId: string): Promise<void> {
  const existingLeadCount = await prisma.leadCompany.count({ where: { tenantId } });
  if (existingLeadCount === 0) {
    await prisma.leadCompany.createMany({
      data: [
        {
          tenantId,
          companyName: 'HRLASER ENGINEERING PVT LTD',
          domesticOverseas: 'DOMESTIC',
          city: 'CHENNAI',
          state: 'TAMIL NADU',
          country: 'INDIA',
          pinCode: '600058',
          address: 'Plot 42, Ambattur Industrial Estate, Chennai',
          website: 'https://hrlaser.example.com',
          prospect: 'HOT',
          salesContact: 'RAMSIVA',
          createdDate: '2026-12-01',
          nextFollowupDate: '2026-12-22',
          leadSource: 'COLD CALL',
          cargoType: 'MACHINERY',
          serviceType: 'SEA FCL',
          applicableTo: ['Shipper', 'Freight Forwarder'],
          status: 'OPEN',
          companyProfile: 'Industrial laser machinery exporter to EU and Middle East.',
          contacts: [
            {
              id: 'lc-1',
              name: 'RAMSIVA',
              designation: 'Logistics Manager',
              countryCode: '+91',
              mobile: '7358546481',
              phone: '044-26251122',
              email: 'ramsiva@hrlaser.example.com',
              teamsId: 'ramsiva@hrlaser.example.com',
              keyPerson: true,
            },
          ],
          progressUpdates: [
            {
              id: 'pu-1',
              date: '2026-12-05',
              callType: 'INITIAL VISIT',
              remarks: 'Discussed monthly 4x40HC shipments to Hamburg.',
              nextFollowupDate: '2026-12-22',
              createdBy: 'RAMSIVA',
            },
          ],
        },
        {
          tenantId,
          companyName: 'SELVARAJ EXPORT HOUSE',
          domesticOverseas: 'DOMESTIC',
          city: 'COIMBATORE',
          state: 'TAMIL NADU',
          country: 'INDIA',
          pinCode: '641018',
          address: '18 Avinashi Road, Peelamedu, Coimbatore',
          website: 'https://selvarajexports.example.com',
          prospect: 'WARM',
          salesContact: 'PRIYA SHARMA',
          createdDate: '2026-11-28',
          nextFollowupDate: '2026-12-24',
          leadSource: 'EXHIBITION',
          cargoType: 'GENERAL CARGO',
          serviceType: 'SEA LCL',
          applicableTo: ['Shipper'],
          status: 'IN PROGRESS',
          companyProfile: 'Textile and home furnishing exporter.',
          contacts: [
            {
              id: 'lc-2',
              name: 'SELVARAJ',
              designation: 'Director',
              countryCode: '+91',
              mobile: '9677382919',
              phone: '0422-2541200',
              email: 'selvaraj@exports.example.com',
              teamsId: '',
              keyPerson: true,
            },
          ],
        },
      ],
    });
  }

  const existingEnquiryCount = await prisma.enquiry.count({ where: { tenantId } });
  if (existingEnquiryCount === 0) {
    await prisma.enquiry.create({
      data: {
        tenantId,
        enquiryNo: 'ENQ/26-27/0104',
        enquiryDate: '2026-12-10',
        cutoffDate: '2026-12-24',
        customerType: 'EXISTING COMPANY',
        company: 'HRLASER ENGINEERING PVT LTD',
        branch: 'CHENNAI HQ',
        contactName: 'RAMSIVA',
        designation: 'Logistics Manager',
        mobileCountryCode: '+91',
        mobile: '7358546481',
        landline: '044-26251122',
        email: 'ramsiva@hrlaser.example.com',
        address: 'Plot 42, Ambattur Industrial Estate, Chennai',
        applicableTo: ['Shipper'],
        enquiryProspect: 'HOT',
        salesContact: 'RAMSIVA',
        status: 'OPEN',
        shipmentType: 'EXP SEA FCL',
        placeOfReceipt: 'AMBATTUR, CHENNAI',
        originPort: 'INMAA (CHENNAI)',
        destinationPort: 'DEHAM (HAMBURG)',
        placeOfDelivery: 'HAMBURG WAREHOUSE',
        portOfDischarge: 'DEHAM',
        cargoType: 'MACHINERY',
        dgCargo: false,
        noOfPackages: 12,
        packageType: 'WOODEN CRATES',
        shipmentTerm: 'CIF',
        wtUnit: 'KGS',
        netWt: 18500,
        grossWt: 19400,
        chargeWt: 19400,
        invoiceValue: 82000,
        invoiceCurrency: 'USD',
        quotationSent: 'YES',
        financialYear: '2026-27',
      },
    });
  }

  const existingQuotationCount = await prisma.quotation.count({ where: { tenantId } });
  if (existingQuotationCount === 0) {
    await prisma.quotation.create({
      data: {
        tenantId,
        quotationNo: 'QTN/26-27/0042',
        quotationDate: '2026-12-12',
        quotationRef: 'REF-HRL-40HC',
        quotationType: 'DETAILED',
        customerType: 'EXISTING COMPANY',
        company: 'HRLASER ENGINEERING PVT LTD',
        branch: 'CHENNAI HQ',
        contactName: 'RAMSIVA',
        email: 'ramsiva@hrlaser.example.com',
        designation: 'Logistics Manager',
        mobileCountryCode: '+91',
        mobile: '7358546481',
        landline: '044-26251122',
        address: 'Plot 42, Ambattur Industrial Estate, Chennai',
        applicableTo: ['Shipper'],
        salesContact: 'RAMSIVA',
        pricingExecutive: 'DIVYA N',
        status: 'OPEN',
        shipmentType: 'EXP SEA FCL',
        placeOfReceipt: 'CHENNAI',
        originPort: 'INMAA',
        destinationPort: 'DEHAM',
        placeOfDelivery: 'HAMBURG',
        noOfPackages: 12,
        packageType: 'WOODEN CRATES',
        shipmentTerm: 'CIF',
        cargoType: 'MACHINERY',
        dgCargo: false,
        wtUnit: 'KGS',
        netWeight: 18500,
        grossWt: 19400,
        chargeWt: 19400,
        overseasAgent: 'HAMBURG LOGISTICS GMBH',
        partyRef: 'PO-2026-88',
        financialYear: '2026-27',
        chargeLines: [
          {
            id: 'cl-1',
            chargeDescription: 'OCEAN FREIGHT (40HC)',
            unit: 'PER CNTR',
            qty: 1,
            currency: 'USD',
            rate: 2450,
            taxPercent: 0,
          },
          {
            id: 'cl-2',
            chargeDescription: 'ORIGIN THC & DOCUMENTATION',
            unit: 'PER SHPT',
            qty: 1,
            currency: 'INR',
            rate: 18500,
            taxPercent: 18,
          },
        ],
      },
    });
  }

  const existingCallCount = await prisma.callActivity.count({ where: { tenantId } });
  if (existingCallCount === 0) {
    await prisma.callActivity.createMany({
      data: [
        {
          tenantId,
          module: 'LEAD COMPANY',
          name: 'HRLASER ENGINEERING PVT LTD',
          contactPerson: 'RAMSIVA',
          mobile: '7358546481',
          designation: 'Logistics Manager',
          prospect: 'HOT',
          city: 'CHENNAI',
          country: 'INDIA',
          salesContact: 'RAMSIVA',
          callDate: '2026-12-05',
          createdBy: 'RAMSIVA',
          remarks: 'Confirmed Q1 volume forecast for Hamburg route.',
          followType: 'INITIAL VISIT',
          followupDate: '2026-12-22',
          nextAction: 'SEND REVISED FCL QUOTE',
          authorizationPerson: 'ADMIN',
        },
        {
          tenantId,
          module: 'ENQUIRY',
          name: 'SELVARAJ EXPORT HOUSE',
          contactPerson: 'SELVARAJ',
          mobile: '9677382919',
          designation: 'Director',
          prospect: 'WARM',
          city: 'COIMBATORE',
          country: 'INDIA',
          salesContact: 'PRIYA SHARMA',
          callDate: '2026-12-08',
          createdBy: 'PRIYA SHARMA',
          remarks: 'Requested LCL consolidation schedule to Rotterdam.',
          followType: 'PHONE CALL',
          followupDate: '2026-12-24',
          nextAction: 'SHARE SAILING SCHEDULE',
          authorizationPerson: 'PRIYA SHARMA',
        },
      ],
    });
  }

  const existingContractCount = await prisma.contract.count({ where: { tenantId } });
  if (existingContractCount === 0) {
    await prisma.contract.create({
      data: {
        tenantId,
        transactionType: 'SELLING',
        contractRef: 'CTR/26-27/0011',
        applicableTo: 'Shipper',
        internalCompany: 'SJA GLOBAL LOGISTICS PARK PVT LTD',
        extCompany: 'HRLASER ENGINEERING PVT LTD',
        shipmentType: 'EXP SEA FCL',
        fromDate: '2026-04-01',
        toDate: '2027-03-31',
        origin: 'INMAA',
        destination: 'DEHAM',
        status: 'DRAFT',
        remarks: 'Annual FCL rate agreement for European ports.',
        notes: 'Subject to BAF/CAF quarterly review.',
        rates: [
          {
            id: 'cr-1',
            chargeDescription: 'OCEAN FREIGHT 40HC',
            unit: 'PER CNTR',
            rate: 2350,
            currency: 'USD',
          },
          {
            id: 'cr-2',
            chargeDescription: 'CUSTOMS CLEARANCE FEE',
            unit: 'PER SHPT',
            rate: 6500,
            currency: 'INR',
          },
        ],
      },
    });
  }

  console.info(`Seeded Sales records for tenant ${tenantId}`);
}

async function main(): Promise<void> {
  const tenantIdsByDomain = await seedTenants();
  await seedUsers(tenantIdsByDomain);

  const domainsToSeedSales = [
    'localhost',
    'synt-shipping-frontend.vercel.app',
    'synt-acme.vercel.app',
    'synt-globex.vercel.app',
  ];

  for (const domain of domainsToSeedSales) {
    const tenantId = tenantIdsByDomain.get(domain);
    if (tenantId) {
      await seedSalesData(tenantId);
    }
  }
}

main()
  .catch((error: unknown) => {
    console.error('Database seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
