CREATE TABLE "kit_loan_photos" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"kit_loan_id" bigint NOT NULL,
	"kit_item_id" bigint,
	"rotulo" varchar(200) NOT NULL,
	"ordem" integer DEFAULT 0 NOT NULL,
	"momento" varchar(16) DEFAULT 'saida' NOT NULL,
	"photo_url" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "kit_loans" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"kit_id" bigint NOT NULL,
	"to_type" "assigned_to_type" NOT NULL,
	"to_id" bigint NOT NULL,
	"expected_return" timestamp with time zone,
	"note" text,
	"signature_url" text,
	"term_snapshot" text,
	"checked_out_at" timestamp with time zone DEFAULT now() NOT NULL,
	"checked_out_by" bigint,
	"returned_at" timestamp with time zone,
	"returned_by" bigint,
	"return_condition" varchar(16),
	"return_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "assigned_to_type" "assigned_to_type";--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "assigned_to_id" bigint;--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "last_checkout" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "expected_checkin" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "capture_sessions" ADD COLUMN "itens" jsonb;--> statement-breakpoint
ALTER TABLE "capture_sessions" ADD COLUMN "fotos" jsonb;--> statement-breakpoint
ALTER TABLE "kit_loan_photos" ADD CONSTRAINT "kit_loan_photos_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kit_loan_photos" ADD CONSTRAINT "kit_loan_photos_kit_loan_id_kit_loans_id_fk" FOREIGN KEY ("kit_loan_id") REFERENCES "public"."kit_loans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kit_loans" ADD CONSTRAINT "kit_loans_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kit_loans" ADD CONSTRAINT "kit_loans_kit_id_kits_id_fk" FOREIGN KEY ("kit_id") REFERENCES "public"."kits"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "kit_loan_photos_loan_idx" ON "kit_loan_photos" USING btree ("kit_loan_id","momento");--> statement-breakpoint
CREATE INDEX "kit_loans_kit_idx" ON "kit_loans" USING btree ("kit_id","returned_at");--> statement-breakpoint
CREATE INDEX "kit_loans_org_idx" ON "kit_loans" USING btree ("organization_id","deleted_at");