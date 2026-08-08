CREATE TABLE "tipos" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"dominio" varchar(40) NOT NULL,
	"codigo" varchar(64) NOT NULL,
	"rotulo" varchar(120) NOT NULL,
	"descricao" text,
	"cor" varchar(16),
	"icone" varchar(64),
	"ordem" integer DEFAULT 0 NOT NULL,
	"ativo" boolean DEFAULT true NOT NULL,
	"padrao" boolean DEFAULT false NOT NULL,
	"sistema" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
ALTER TABLE "locations" ALTER COLUMN "type" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "inventory_counts" ALTER COLUMN "condition" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "maintenances" ALTER COLUMN "maintenance_type" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "asset_tags" ALTER COLUMN "tag_type" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "real_estate" ALTER COLUMN "kind" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "real_estate" ALTER COLUMN "occupancy" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "vehicles" ALTER COLUMN "fuel" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "vehicles" ALTER COLUMN "category" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "vehicle_docs" ALTER COLUMN "tipo" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "vehicle_parts" ALTER COLUMN "tipo" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "vehicle_trips" ALTER COLUMN "nivel_tanque_saida" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "vehicle_trips" ALTER COLUMN "nivel_tanque_retorno" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "people" ALTER COLUMN "type" SET DATA TYPE varchar(64);--> statement-breakpoint
ALTER TABLE "tipos" ADD CONSTRAINT "tipos_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "tipos_dominio_codigo_uq" ON "tipos" USING btree ("organization_id","dominio","codigo");--> statement-breakpoint
CREATE INDEX "tipos_org_dominio_idx" ON "tipos" USING btree ("organization_id","dominio","ativo");