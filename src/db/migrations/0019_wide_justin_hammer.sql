DROP INDEX "kit_items_kit_idx";--> statement-breakpoint
ALTER TABLE "kit_items" ALTER COLUMN "item_id" SET DEFAULT 0;--> statement-breakpoint
ALTER TABLE "kit_items" ADD COLUMN "descricao" varchar(200);--> statement-breakpoint
ALTER TABLE "kit_items" ADD COLUMN "unidade" varchar(16) DEFAULT 'un' NOT NULL;--> statement-breakpoint
ALTER TABLE "kit_items" ADD COLUMN "obrigatorio" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "codigo" varchar(64);--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "category_id" bigint;--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "location_id" bigint;--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "loanable" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "last_inventory_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "last_inventory_by" bigint;--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "last_inventory_session_id" bigint;--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "last_inventory_condition" varchar(16);--> statement-breakpoint
ALTER TABLE "kits" ADD COLUMN "last_inventory_location_id" bigint;--> statement-breakpoint
ALTER TABLE "kits" ADD CONSTRAINT "kits_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kits" ADD CONSTRAINT "kits_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "kits_codigo_uq" ON "kits" USING btree ("organization_id","codigo");--> statement-breakpoint
CREATE INDEX "kit_items_kit_idx" ON "kit_items" USING btree ("kit_id","deleted_at");