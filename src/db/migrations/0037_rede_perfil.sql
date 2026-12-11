CREATE TABLE "net_profiles" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"asset_id" bigint NOT NULL,
	"platform" varchar(32) NOT NULL,
	"host" varchar(255) NOT NULL,
	"protocol" varchar(8) DEFAULT 'ssh' NOT NULL,
	"port" integer,
	"serial_baud" integer,
	"username" varchar(128),
	"jump_profile_id" bigint,
	"host_key_fingerprint" varchar(128),
	"legacy_algorithms" boolean DEFAULT false NOT NULL,
	"read_only" boolean DEFAULT false NOT NULL,
	"credential_ref" varchar(255),
	"credential_owner_id" bigint,
	"credential_rotated_at" timestamp with time zone,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
ALTER TABLE "net_profiles" ADD CONSTRAINT "net_profiles_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_profiles" ADD CONSTRAINT "net_profiles_asset_id_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_profiles" ADD CONSTRAINT "net_profiles_jump_profile_id_net_profiles_id_fk" FOREIGN KEY ("jump_profile_id") REFERENCES "public"."net_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_profiles" ADD CONSTRAINT "net_profiles_credential_owner_id_users_id_fk" FOREIGN KEY ("credential_owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "net_profiles_org_idx" ON "net_profiles" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "net_profiles_asset_vivo_uq" ON "net_profiles" USING btree ("asset_id") WHERE deleted_at IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "net_profiles_host_vivo_uq" ON "net_profiles" USING btree ("organization_id","host") WHERE deleted_at IS NULL AND protocol <> 'serial';