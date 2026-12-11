CREATE TABLE "kb_commands" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint,
	"key" varchar(128) NOT NULL,
	"kind" varchar(16) NOT NULL,
	"platform" varchar(32) NOT NULL,
	"category" varchar(48) NOT NULL,
	"title" varchar(255) NOT NULL,
	"command" text NOT NULL,
	"template" text,
	"description" text NOT NULL,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"risk" varchar(16) NOT NULL,
	"basic" boolean DEFAULT false NOT NULL,
	"source" varchar(16) NOT NULL,
	"content_hash" varchar(64) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "kb_reviews" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"command_id" bigint NOT NULL,
	"content_hash" varchar(64) NOT NULL,
	"status" varchar(24) NOT NULL,
	"note" text,
	"reviewed_by" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
ALTER TABLE "kb_commands" ADD CONSTRAINT "kb_commands_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kb_reviews" ADD CONSTRAINT "kb_reviews_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kb_reviews" ADD CONSTRAINT "kb_reviews_command_id_kb_commands_id_fk" FOREIGN KEY ("command_id") REFERENCES "public"."kb_commands"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kb_reviews" ADD CONSTRAINT "kb_reviews_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "kb_commands_sistema_uq" ON "kb_commands" USING btree ("key") WHERE organization_id IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "kb_commands_org_uq" ON "kb_commands" USING btree ("organization_id","key") WHERE organization_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX "kb_commands_kind_idx" ON "kb_commands" USING btree ("kind","platform");--> statement-breakpoint
CREATE INDEX "kb_reviews_cmd_idx" ON "kb_reviews" USING btree ("organization_id","command_id","id");