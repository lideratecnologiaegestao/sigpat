CREATE TYPE "public"."fuel_type" AS ENUM('gasoline', 'ethanol', 'diesel', 'flex', 'electric', 'gnv');--> statement-breakpoint
CREATE TYPE "public"."occupancy_type" AS ENUM('own', 'rented', 'lent');--> statement-breakpoint
CREATE TYPE "public"."real_estate_kind" AS ENUM('land', 'building', 'room', 'other');--> statement-breakpoint
CREATE TYPE "public"."schedule_interval" AS ENUM('days', 'km', 'hours');--> statement-breakpoint
CREATE TYPE "public"."tag_type" AS ENUM('qr', 'barcode', 'rfid_uhf', 'rfid_hf', 'nfc');--> statement-breakpoint
CREATE TYPE "public"."vehicle_category" AS ENUM('car', 'van', 'bus', 'truck', 'motorcycle', 'other');--> statement-breakpoint
CREATE TABLE "asset_tags" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"taggable_type" varchar(32) DEFAULT 'asset' NOT NULL,
	"taggable_id" bigint NOT NULL,
	"tag_type" "tag_type" DEFAULT 'rfid_uhf' NOT NULL,
	"code" varchar(128) NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "kit_items" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"kit_id" bigint NOT NULL,
	"item_type" varchar(32) DEFAULT 'asset' NOT NULL,
	"item_id" bigint NOT NULL,
	"qty" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "kits" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"name" varchar(200) NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "maintenance_schedules" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"item_type" varchar(32) DEFAULT 'asset' NOT NULL,
	"item_id" bigint NOT NULL,
	"title" varchar(200) NOT NULL,
	"interval_type" "schedule_interval" DEFAULT 'days' NOT NULL,
	"interval_value" integer DEFAULT 30 NOT NULL,
	"next_due_at" timestamp with time zone,
	"next_due_value" integer,
	"last_done_at" timestamp with time zone,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "real_estate" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"name" varchar(200) NOT NULL,
	"kind" real_estate_kind DEFAULT 'building' NOT NULL,
	"registration_number" varchar(80),
	"address" text,
	"geo_lat" varchar(32),
	"geo_lng" varchar(32),
	"area_total" numeric(12, 2),
	"area_built" numeric(12, 2),
	"acquisition_date" timestamp with time zone,
	"acquisition_value" numeric(15, 2),
	"venal_value" numeric(15, 2),
	"iptu_registration" varchar(80),
	"occupancy" "occupancy_type" DEFAULT 'own' NOT NULL,
	"responsible_id" bigint,
	"notes" text,
	"image_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "report_templates" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"name" varchar(200) NOT NULL,
	"base_key" varchar(64) NOT NULL,
	"columns" jsonb,
	"filters" jsonb,
	"schedule" varchar(64),
	"recipients" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "tag_scans" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"code" varchar(128) NOT NULL,
	"source" varchar(24) DEFAULT 'portal' NOT NULL,
	"purpose" varchar(24) DEFAULT 'lookup' NOT NULL,
	"location_id" bigint,
	"device_id" varchar(64),
	"scanned_by" bigint,
	"scanned_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "vehicle_fuelings" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"vehicle_id" bigint NOT NULL,
	"date" timestamp with time zone DEFAULT now() NOT NULL,
	"odometer" integer,
	"liters" numeric(10, 2),
	"price_per_liter" numeric(10, 3),
	"total" numeric(12, 2),
	"station" varchar(160),
	"driver_id" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "vehicles" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"plate" varchar(16) NOT NULL,
	"renavam" varchar(24),
	"chassi" varchar(32),
	"brand" varchar(80),
	"model" varchar(120),
	"year_manufacture" integer,
	"year_model" integer,
	"color" varchar(40),
	"fuel" "fuel_type" DEFAULT 'flex',
	"category" "vehicle_category" DEFAULT 'car',
	"odometer" integer DEFAULT 0 NOT NULL,
	"crlv_expiry" timestamp with time zone,
	"insurance_expiry" timestamp with time zone,
	"driver_id" bigint,
	"location_id" bigint,
	"notes" text,
	"image_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "webhook_deliveries" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"webhook_id" bigint NOT NULL,
	"event" varchar(64) NOT NULL,
	"payload" jsonb,
	"status_code" integer,
	"success" boolean DEFAULT false NOT NULL,
	"attempted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "webhooks" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"name" varchar(160) NOT NULL,
	"url" text NOT NULL,
	"secret" varchar(120),
	"events" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
ALTER TABLE "asset_tags" ADD CONSTRAINT "asset_tags_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kit_items" ADD CONSTRAINT "kit_items_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kit_items" ADD CONSTRAINT "kit_items_kit_id_kits_id_fk" FOREIGN KEY ("kit_id") REFERENCES "public"."kits"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kits" ADD CONSTRAINT "kits_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_schedules" ADD CONSTRAINT "maintenance_schedules_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "real_estate" ADD CONSTRAINT "real_estate_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "report_templates" ADD CONSTRAINT "report_templates_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tag_scans" ADD CONSTRAINT "tag_scans_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_fuelings" ADD CONSTRAINT "vehicle_fuelings_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_fuelings" ADD CONSTRAINT "vehicle_fuelings_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webhook_deliveries" ADD CONSTRAINT "webhook_deliveries_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webhook_deliveries" ADD CONSTRAINT "webhook_deliveries_webhook_id_webhooks_id_fk" FOREIGN KEY ("webhook_id") REFERENCES "public"."webhooks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webhooks" ADD CONSTRAINT "webhooks_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "asset_tags_code_uq" ON "asset_tags" USING btree ("organization_id","code");--> statement-breakpoint
CREATE INDEX "asset_tags_taggable_idx" ON "asset_tags" USING btree ("taggable_type","taggable_id");--> statement-breakpoint
CREATE INDEX "kit_items_kit_idx" ON "kit_items" USING btree ("kit_id");--> statement-breakpoint
CREATE INDEX "kits_org_idx" ON "kits" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "maint_sched_org_idx" ON "maintenance_schedules" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "real_estate_org_idx" ON "real_estate" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "report_templates_org_idx" ON "report_templates" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "tag_scans_code_idx" ON "tag_scans" USING btree ("code","scanned_at");--> statement-breakpoint
CREATE INDEX "fuelings_vehicle_idx" ON "vehicle_fuelings" USING btree ("vehicle_id","date");--> statement-breakpoint
CREATE UNIQUE INDEX "vehicles_plate_uq" ON "vehicles" USING btree ("organization_id","plate");--> statement-breakpoint
CREATE INDEX "vehicles_org_idx" ON "vehicles" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "webhook_deliveries_hook_idx" ON "webhook_deliveries" USING btree ("webhook_id","attempted_at");--> statement-breakpoint
CREATE INDEX "webhooks_org_idx" ON "webhooks" USING btree ("organization_id","deleted_at");