-- AlterTable: add tenant_id as nullable first so existing users can be backfilled safely
ALTER TABLE "users" ADD COLUMN "tenant_id" TEXT;

-- Backfill existing users to the default 'localhost' tenant (or earliest tenant if localhost is absent)
UPDATE "users"
SET "tenant_id" = COALESCE(
  (SELECT "id" FROM "tenants" WHERE "domain" = 'localhost' LIMIT 1),
  (SELECT "id" FROM "tenants" ORDER BY "created_at" ASC LIMIT 1)
)
WHERE "tenant_id" IS NULL;

ALTER TABLE "users" ALTER COLUMN "tenant_id" SET NOT NULL;

-- Replace global unique email with per-tenant unique (tenant_id, email)
DROP INDEX IF EXISTS "users_email_key";
CREATE UNIQUE INDEX "users_tenant_id_email_key" ON "users"("tenant_id", "email");
CREATE INDEX "users_tenant_id_idx" ON "users"("tenant_id");

-- AddForeignKey
ALTER TABLE "users"
ADD CONSTRAINT "users_tenant_id_fkey"
FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
