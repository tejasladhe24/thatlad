-- Remap OrgRole owner|admin|developer → member|admin; add ConsoleUser.super_admin.
ALTER TABLE "organization_members" ALTER COLUMN "role" TYPE text USING "role"::text;--> statement-breakpoint
UPDATE "organization_members" SET "role" = 'admin' WHERE "role" IN ('owner', 'admin');--> statement-breakpoint
UPDATE "organization_members" SET "role" = 'member' WHERE "role" = 'developer';--> statement-breakpoint
DROP TYPE "public"."org_role";--> statement-breakpoint
CREATE TYPE "public"."org_role" AS ENUM('member', 'admin');--> statement-breakpoint
ALTER TABLE "organization_members" ALTER COLUMN "role" TYPE "public"."org_role" USING "role"::"public"."org_role";--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "super_admin" boolean DEFAULT false NOT NULL;
