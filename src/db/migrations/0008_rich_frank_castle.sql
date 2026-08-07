CREATE TYPE "public"."inv_condition" AS ENUM('good', 'fair', 'damaged', 'repair', 'discard');--> statement-breakpoint
ALTER TABLE "inventory_counts" ADD COLUMN "condition" "inv_condition";--> statement-breakpoint
ALTER TABLE "inventory_counts" ADD COLUMN "condition_note" text;--> statement-breakpoint
ALTER TABLE "inventory_counts" ADD COLUMN "photo_url" text;