-- CreateTable
CREATE TABLE "lead_companies" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "company_name" TEXT NOT NULL,
    "domestic_overseas" TEXT NOT NULL DEFAULT 'DOMESTIC',
    "city" TEXT NOT NULL DEFAULT '',
    "state" TEXT NOT NULL DEFAULT '',
    "country" TEXT NOT NULL DEFAULT 'INDIA',
    "pin_code" TEXT NOT NULL DEFAULT '',
    "address" TEXT NOT NULL DEFAULT '',
    "website" TEXT NOT NULL DEFAULT '',
    "prospect" TEXT NOT NULL DEFAULT 'HOT',
    "sales_contact" TEXT NOT NULL DEFAULT '',
    "created_date" TEXT NOT NULL,
    "next_followup_date" TEXT NOT NULL DEFAULT '',
    "lead_source" TEXT NOT NULL DEFAULT '',
    "cargo_type" TEXT NOT NULL DEFAULT '',
    "service_type" TEXT NOT NULL DEFAULT '',
    "applicable_to" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "company_profile" TEXT NOT NULL DEFAULT '',
    "contacts" JSONB NOT NULL DEFAULT '[]',
    "progress_updates" JSONB NOT NULL DEFAULT '[]',
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "history" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lead_companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiries" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "enquiry_no" TEXT NOT NULL,
    "enquiry_date" TEXT NOT NULL,
    "cutoff_date" TEXT NOT NULL DEFAULT '',
    "customer_type" TEXT NOT NULL DEFAULT 'EXISTING COMPANY',
    "company" TEXT NOT NULL,
    "branch" TEXT NOT NULL DEFAULT '',
    "contact_name" TEXT NOT NULL DEFAULT '',
    "designation" TEXT NOT NULL DEFAULT '',
    "mobile_country_code" TEXT NOT NULL DEFAULT '+91',
    "mobile" TEXT NOT NULL DEFAULT '',
    "landline" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "address" TEXT NOT NULL DEFAULT '',
    "applicable_to" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "enquiry_prospect" TEXT NOT NULL DEFAULT 'HOT',
    "sales_contact" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "shipment_type" TEXT NOT NULL,
    "place_of_receipt" TEXT NOT NULL DEFAULT '',
    "origin_port" TEXT NOT NULL DEFAULT '',
    "destination_port" TEXT NOT NULL DEFAULT '',
    "place_of_delivery" TEXT NOT NULL DEFAULT '',
    "port_of_discharge" TEXT NOT NULL DEFAULT '',
    "cargo_type" TEXT NOT NULL DEFAULT '',
    "dg_cargo" BOOLEAN NOT NULL DEFAULT false,
    "no_of_packages" INTEGER NOT NULL DEFAULT 0,
    "package_type" TEXT NOT NULL DEFAULT '',
    "shipment_term" TEXT NOT NULL DEFAULT '',
    "wt_unit" TEXT NOT NULL DEFAULT 'KGS',
    "net_wt" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gross_wt" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "charge_wt" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "invoice_value" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "invoice_currency" TEXT NOT NULL DEFAULT 'USD',
    "quotation_sent" TEXT NOT NULL DEFAULT 'NO',
    "financial_year" TEXT NOT NULL DEFAULT '2026-27',
    "progress_updates" JSONB NOT NULL DEFAULT '[]',
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "history" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotations" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "quotation_no" TEXT NOT NULL,
    "quotation_date" TEXT NOT NULL,
    "quotation_ref" TEXT NOT NULL DEFAULT '',
    "quotation_type" TEXT NOT NULL DEFAULT 'NORMAL',
    "customer_type" TEXT NOT NULL DEFAULT 'EXISTING COMPANY',
    "company" TEXT NOT NULL,
    "branch" TEXT NOT NULL DEFAULT '',
    "contact_name" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "designation" TEXT NOT NULL DEFAULT '',
    "mobile_country_code" TEXT NOT NULL DEFAULT '+91',
    "mobile" TEXT NOT NULL DEFAULT '',
    "landline" TEXT NOT NULL DEFAULT '',
    "address" TEXT NOT NULL DEFAULT '',
    "applicable_to" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sales_contact" TEXT NOT NULL DEFAULT '',
    "pricing_executive" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "shipment_type" TEXT NOT NULL,
    "place_of_receipt" TEXT NOT NULL DEFAULT '',
    "origin_port" TEXT NOT NULL DEFAULT '',
    "destination_port" TEXT NOT NULL DEFAULT '',
    "place_of_delivery" TEXT NOT NULL DEFAULT '',
    "no_of_packages" INTEGER NOT NULL DEFAULT 0,
    "package_type" TEXT NOT NULL DEFAULT '',
    "shipment_term" TEXT NOT NULL DEFAULT '',
    "cargo_type" TEXT NOT NULL DEFAULT '',
    "dg_cargo" BOOLEAN NOT NULL DEFAULT false,
    "wt_unit" TEXT NOT NULL DEFAULT 'KGS',
    "net_weight" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gross_wt" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "charge_wt" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "overseas_agent" TEXT NOT NULL DEFAULT '',
    "party_ref" TEXT NOT NULL DEFAULT '',
    "financial_year" TEXT NOT NULL DEFAULT '2026-27',
    "charge_lines" JSONB NOT NULL DEFAULT '[]',
    "progress_updates" JSONB NOT NULL DEFAULT '[]',
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "history" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quotations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "call_activities" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "module" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact_person" TEXT NOT NULL DEFAULT '',
    "mobile" TEXT NOT NULL DEFAULT '',
    "designation" TEXT NOT NULL DEFAULT '',
    "prospect" TEXT NOT NULL DEFAULT '',
    "city" TEXT NOT NULL DEFAULT '',
    "country" TEXT NOT NULL DEFAULT '',
    "sales_contact" TEXT NOT NULL DEFAULT '',
    "call_date" TEXT NOT NULL,
    "created_by" TEXT NOT NULL DEFAULT '',
    "remarks" TEXT NOT NULL DEFAULT '',
    "follow_type" TEXT NOT NULL DEFAULT '',
    "followup_date" TEXT NOT NULL DEFAULT '',
    "next_action" TEXT NOT NULL DEFAULT '',
    "authorization_person" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "call_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contracts" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "transaction_type" TEXT NOT NULL DEFAULT 'SELLING',
    "contract_ref" TEXT NOT NULL,
    "applicable_to" TEXT NOT NULL DEFAULT '',
    "internal_company" TEXT NOT NULL DEFAULT '',
    "ext_company" TEXT NOT NULL DEFAULT '',
    "shipment_type" TEXT NOT NULL DEFAULT '',
    "from_date" TEXT NOT NULL,
    "to_date" TEXT NOT NULL,
    "origin" TEXT NOT NULL DEFAULT '',
    "destination" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "remarks" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "rates" JSONB NOT NULL DEFAULT '[]',
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "history" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contracts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "lead_companies_tenant_id_idx" ON "lead_companies"("tenant_id");
CREATE INDEX "enquiries_tenant_id_idx" ON "enquiries"("tenant_id");
CREATE INDEX "quotations_tenant_id_idx" ON "quotations"("tenant_id");
CREATE INDEX "call_activities_tenant_id_idx" ON "call_activities"("tenant_id");
CREATE INDEX "contracts_tenant_id_idx" ON "contracts"("tenant_id");

-- AddForeignKey
ALTER TABLE "lead_companies" ADD CONSTRAINT "lead_companies_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quotations" ADD CONSTRAINT "quotations_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "call_activities" ADD CONSTRAINT "call_activities_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
