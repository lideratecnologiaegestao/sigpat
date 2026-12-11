CREATE TABLE "kb_guides" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint,
	"key" varchar(128) NOT NULL,
	"section" varchar(24) NOT NULL,
	"level" varchar(16) NOT NULL,
	"title" varchar(255) NOT NULL,
	"summary" text NOT NULL,
	"body" text NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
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
CREATE TABLE "kb_scenarios" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint,
	"key" varchar(128) NOT NULL,
	"kind" varchar(16) NOT NULL,
	"platform" varchar(32) NOT NULL,
	"task" varchar(64) NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"steps" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"risk" varchar(16) NOT NULL,
	"change" boolean DEFAULT false NOT NULL,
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
ALTER TABLE "kb_reviews" ALTER COLUMN "command_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "kb_reviews" ADD COLUMN "guide_id" bigint;--> statement-breakpoint
ALTER TABLE "kb_reviews" ADD COLUMN "scenario_id" bigint;--> statement-breakpoint
ALTER TABLE "kb_guides" ADD CONSTRAINT "kb_guides_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kb_scenarios" ADD CONSTRAINT "kb_scenarios_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "kb_guides_sistema_uq" ON "kb_guides" USING btree ("key") WHERE organization_id IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "kb_guides_org_uq" ON "kb_guides" USING btree ("organization_id","key") WHERE organization_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "kb_scenarios_sistema_uq" ON "kb_scenarios" USING btree ("key") WHERE organization_id IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "kb_scenarios_org_uq" ON "kb_scenarios" USING btree ("organization_id","key") WHERE organization_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX "kb_scenarios_kind_idx" ON "kb_scenarios" USING btree ("kind","platform");--> statement-breakpoint
ALTER TABLE "kb_reviews" ADD CONSTRAINT "kb_reviews_guide_id_kb_guides_id_fk" FOREIGN KEY ("guide_id") REFERENCES "public"."kb_guides"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kb_reviews" ADD CONSTRAINT "kb_reviews_scenario_id_kb_scenarios_id_fk" FOREIGN KEY ("scenario_id") REFERENCES "public"."kb_scenarios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "kb_reviews_guia_idx" ON "kb_reviews" USING btree ("organization_id","guide_id","id");--> statement-breakpoint
CREATE INDEX "kb_reviews_roteiro_idx" ON "kb_reviews" USING btree ("organization_id","scenario_id","id");--> statement-breakpoint
ALTER TABLE "kb_reviews" ADD CONSTRAINT "kb_reviews_um_alvo" CHECK (num_nonnulls("kb_reviews"."command_id", "kb_reviews"."guide_id", "kb_reviews"."scenario_id") = 1);