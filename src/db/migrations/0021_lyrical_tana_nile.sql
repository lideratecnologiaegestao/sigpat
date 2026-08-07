CREATE TYPE "public"."reserva_item" AS ENUM('asset', 'kit', 'location', 'accessory');--> statement-breakpoint
CREATE TYPE "public"."reserva_status" AS ENUM('solicitada', 'confirmada', 'fila', 'em_uso', 'concluida', 'cancelada', 'recusada');--> statement-breakpoint
CREATE TABLE "reservas" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"item_type" "reserva_item" NOT NULL,
	"item_id" bigint NOT NULL,
	"to_type" "assigned_to_type" NOT NULL,
	"to_id" bigint NOT NULL,
	"inicio" timestamp with time zone NOT NULL,
	"fim" timestamp with time zone NOT NULL,
	"status" "reserva_status" DEFAULT 'solicitada' NOT NULL,
	"finalidade" varchar(200),
	"observacao" text,
	"decidido_por" bigint,
	"decidido_em" timestamp with time zone,
	"motivo_decisao" text,
	"retirado_em" timestamp with time zone,
	"retirado_por" bigint,
	"devolvido_em" timestamp with time zone,
	"devolvido_por" bigint,
	"emprestimo_ref" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
ALTER TABLE "reservas" ADD CONSTRAINT "reservas_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reservas_item_idx" ON "reservas" USING btree ("item_type","item_id","inicio");--> statement-breakpoint
CREATE INDEX "reservas_org_idx" ON "reservas" USING btree ("organization_id","status","inicio");