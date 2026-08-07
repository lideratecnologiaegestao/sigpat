CREATE TYPE "public"."person_type" AS ENUM('member', 'student', 'employee', 'third_party', 'other');--> statement-breakpoint
ALTER TYPE "public"."assigned_to_type" ADD VALUE 'person';--> statement-breakpoint
CREATE TABLE "people" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"name" varchar(255) NOT NULL,
	"type" "person_type" DEFAULT 'member' NOT NULL,
	"document" varchar(32),
	"rg" varchar(32),
	"email" varchar(255),
	"phone" varchar(32),
	"registration" varchar(64),
	"department_id" bigint,
	"user_id" bigint,
	"notes" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
ALTER TABLE "people" ADD CONSTRAINT "people_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "people" ADD CONSTRAINT "people_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "people_org_idx" ON "people" USING btree ("organization_id","deleted_at");