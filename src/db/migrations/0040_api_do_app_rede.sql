CREATE TABLE "net_commands" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"asset_id" bigint NOT NULL,
	"profile_id" bigint,
	"installation_id" bigint NOT NULL,
	"user_id" bigint NOT NULL,
	"command" text NOT NULL,
	"risk" varchar(16) NOT NULL,
	"origin" varchar(16) NOT NULL,
	"origin_key" varchar(160),
	"exit_code" integer,
	"executed_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "net_config_backups" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"asset_id" bigint NOT NULL,
	"profile_id" bigint,
	"installation_id" bigint NOT NULL,
	"user_id" bigint NOT NULL,
	"content" text NOT NULL,
	"content_hash" varchar(64) NOT NULL,
	"size_bytes" integer NOT NULL,
	"captured_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "net_diagnostics" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"asset_id" bigint NOT NULL,
	"profile_id" bigint,
	"installation_id" bigint NOT NULL,
	"user_id" bigint NOT NULL,
	"kind" varchar(64) NOT NULL,
	"findings" jsonb NOT NULL,
	"status" varchar(16) NOT NULL,
	"executed_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "net_installations" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"user_id" bigint NOT NULL,
	"machine_name" varchar(160) NOT NULL,
	"system" varchar(32),
	"app_version" varchar(32),
	"token_hash" text NOT NULL,
	"prefixo" varchar(16) NOT NULL,
	"last_seen_at" timestamp with time zone,
	"last_ip" varchar(64),
	"revoked_at" timestamp with time zone,
	"revoked_by" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
ALTER TABLE "net_commands" ADD CONSTRAINT "net_commands_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_commands" ADD CONSTRAINT "net_commands_asset_id_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_commands" ADD CONSTRAINT "net_commands_profile_id_net_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."net_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_commands" ADD CONSTRAINT "net_commands_installation_id_net_installations_id_fk" FOREIGN KEY ("installation_id") REFERENCES "public"."net_installations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_commands" ADD CONSTRAINT "net_commands_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_config_backups" ADD CONSTRAINT "net_config_backups_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_config_backups" ADD CONSTRAINT "net_config_backups_asset_id_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_config_backups" ADD CONSTRAINT "net_config_backups_profile_id_net_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."net_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_config_backups" ADD CONSTRAINT "net_config_backups_installation_id_net_installations_id_fk" FOREIGN KEY ("installation_id") REFERENCES "public"."net_installations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_config_backups" ADD CONSTRAINT "net_config_backups_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_diagnostics" ADD CONSTRAINT "net_diagnostics_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_diagnostics" ADD CONSTRAINT "net_diagnostics_asset_id_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_diagnostics" ADD CONSTRAINT "net_diagnostics_profile_id_net_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."net_profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_diagnostics" ADD CONSTRAINT "net_diagnostics_installation_id_net_installations_id_fk" FOREIGN KEY ("installation_id") REFERENCES "public"."net_installations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_diagnostics" ADD CONSTRAINT "net_diagnostics_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_installations" ADD CONSTRAINT "net_installations_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_installations" ADD CONSTRAINT "net_installations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "net_installations" ADD CONSTRAINT "net_installations_revoked_by_users_id_fk" FOREIGN KEY ("revoked_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "net_commands_bem_idx" ON "net_commands" USING btree ("organization_id","asset_id","executed_at");--> statement-breakpoint
CREATE INDEX "net_commands_inst_idx" ON "net_commands" USING btree ("installation_id");--> statement-breakpoint
CREATE INDEX "net_config_backups_bem_idx" ON "net_config_backups" USING btree ("organization_id","asset_id","captured_at");--> statement-breakpoint
CREATE INDEX "net_diagnostics_bem_idx" ON "net_diagnostics" USING btree ("organization_id","asset_id","executed_at");--> statement-breakpoint
CREATE UNIQUE INDEX "net_installations_hash_uq" ON "net_installations" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "net_installations_user_idx" ON "net_installations" USING btree ("organization_id","user_id","revoked_at");