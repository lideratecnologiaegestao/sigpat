ALTER TYPE "public"."audit_action" ADD VALUE 'AUDIT_VIEW';--> statement-breakpoint
ALTER TYPE "public"."audit_action" ADD VALUE 'EXPORT';--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "painel" jsonb;