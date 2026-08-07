ALTER TABLE "categories" ADD COLUMN "parent_id" bigint;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "category_id" bigint;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "subcategory_id" bigint;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "manufacturer_id" bigint;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "model_name" varchar(200);--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "last_inventory_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "last_inventory_by" bigint;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "last_inventory_session_id" bigint;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "last_inventory_condition" varchar(16);--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "last_inventory_location_id" bigint;--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "category_id" bigint;--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "subcategory_id" bigint;--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "last_inventory_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "last_inventory_by" bigint;--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "last_inventory_session_id" bigint;--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "last_inventory_condition" varchar(16);--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "last_inventory_location_id" bigint;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "category_id" bigint;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "subcategory_id" bigint;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "last_inventory_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "last_inventory_by" bigint;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "last_inventory_session_id" bigint;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "last_inventory_condition" varchar(16);--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "last_inventory_location_id" bigint;--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_parent_id_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_subcategory_id_categories_id_fk" FOREIGN KEY ("subcategory_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_manufacturer_id_manufacturers_id_fk" FOREIGN KEY ("manufacturer_id") REFERENCES "public"."manufacturers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "real_estate" ADD CONSTRAINT "real_estate_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "real_estate" ADD CONSTRAINT "real_estate_subcategory_id_categories_id_fk" FOREIGN KEY ("subcategory_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_subcategory_id_categories_id_fk" FOREIGN KEY ("subcategory_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "categories_parent_idx" ON "categories" USING btree ("parent_id");