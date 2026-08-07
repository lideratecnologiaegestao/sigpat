ALTER TABLE "assets" ADD COLUMN "loanable" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "checkout_acceptances" ADD COLUMN "photo_url" text;--> statement-breakpoint
ALTER TABLE "checkout_acceptances" ADD COLUMN "returned_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "checkout_acceptances" ADD COLUMN "returned_by" bigint;--> statement-breakpoint
ALTER TABLE "checkout_acceptances" ADD COLUMN "return_movement_id" bigint;--> statement-breakpoint
ALTER TABLE "checkout_acceptances" ADD COLUMN "return_condition" varchar(16);--> statement-breakpoint
ALTER TABLE "checkout_acceptances" ADD COLUMN "return_note" text;--> statement-breakpoint
ALTER TABLE "checkout_acceptances" ADD COLUMN "return_photo_url" text;--> statement-breakpoint
ALTER TABLE "movements" ADD COLUMN "photo_url" text;--> statement-breakpoint
ALTER TABLE "movements" ADD COLUMN "condition" varchar(16);