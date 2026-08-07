CREATE TYPE "public"."maintenance_status" AS ENUM('scheduled', 'in_progress', 'done', 'canceled');--> statement-breakpoint
CREATE TYPE "public"."maintenance_type" AS ENUM('repair', 'preventive', 'inspection', 'calibration', 'upgrade');--> statement-breakpoint
CREATE TABLE "maintenances" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"item_type" varchar(32) DEFAULT 'asset' NOT NULL,
	"item_id" bigint NOT NULL,
	"maintenance_type" "maintenance_type" DEFAULT 'repair' NOT NULL,
	"title" varchar(255) NOT NULL,
	"supplier_id" bigint,
	"cost" numeric(15, 2),
	"start_date" timestamp with time zone,
	"expected_completion_date" timestamp with time zone,
	"completion_date" timestamp with time zone,
	"is_warranty" boolean DEFAULT false NOT NULL,
	"status" "maintenance_status" DEFAULT 'scheduled' NOT NULL,
	"notes" text,
	"url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
ALTER TABLE "maintenances" ADD CONSTRAINT "maintenances_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenances" ADD CONSTRAINT "maintenances_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "maintenances_org_idx" ON "maintenances" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "maintenances_item_idx" ON "maintenances" USING btree ("item_type","item_id");