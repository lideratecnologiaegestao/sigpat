CREATE TYPE "public"."veiculo_situacao" AS ENUM('disponivel', 'em_uso', 'manutencao', 'indisponivel', 'baixado');--> statement-breakpoint
CREATE TYPE "public"."nivel_tanque" AS ENUM('vazio', '1_4', '1_2', '3_4', 'cheio');--> statement-breakpoint
CREATE TYPE "public"."pneu_status" AS ENUM('novo', 'em_uso', 'estepe', 'recapado', 'descartado');--> statement-breakpoint
CREATE TYPE "public"."viagem_status" AS ENUM('em_andamento', 'concluida', 'cancelada');--> statement-breakpoint
CREATE TABLE "vehicle_docs" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"vehicle_id" bigint NOT NULL,
	"tipo" varchar(40) NOT NULL,
	"numero" varchar(80),
	"emitido_em" timestamp with time zone,
	"valido_ate" timestamp with time zone,
	"valor" numeric(12, 2),
	"arquivo_url" text,
	"notas" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "vehicle_fines" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"vehicle_id" bigint NOT NULL,
	"trip_id" bigint,
	"auto_infracao" varchar(64),
	"descricao" varchar(255) NOT NULL,
	"ocorrida_em" timestamp with time zone,
	"local" varchar(200),
	"valor" numeric(12, 2),
	"pontos" integer,
	"vencimento" timestamp with time zone,
	"paga_em" timestamp with time zone,
	"condutor_tipo" varchar(16),
	"condutor_id" bigint,
	"condutor_indicado_em" timestamp with time zone,
	"notas" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "vehicle_insurances" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"vehicle_id" bigint NOT NULL,
	"seguradora" varchar(160) NOT NULL,
	"apolice" varchar(80),
	"corretor" varchar(160),
	"supplier_id" bigint,
	"inicio_vigencia" timestamp with time zone,
	"fim_vigencia" timestamp with time zone,
	"premio" numeric(12, 2),
	"franquia" numeric(12, 2),
	"coberturas" text,
	"telefone_assistencia" varchar(40),
	"notas" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "vehicle_parts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"vehicle_id" bigint NOT NULL,
	"manutencao_id" bigint,
	"tipo" varchar(24) DEFAULT 'peca' NOT NULL,
	"descricao" varchar(200) NOT NULL,
	"marca" varchar(80),
	"codigo_peca" varchar(64),
	"quantidade" numeric(10, 2) DEFAULT '1' NOT NULL,
	"unidade" varchar(16) DEFAULT 'un' NOT NULL,
	"custo_unitario" numeric(12, 2),
	"custo_total" numeric(12, 2),
	"trocado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"odometro" integer,
	"supplier_id" bigint,
	"proxima_km" integer,
	"proxima_em" timestamp with time zone,
	"garantia_meses" integer,
	"notas" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "vehicle_tires" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"vehicle_id" bigint NOT NULL,
	"posicao" varchar(40) NOT NULL,
	"marca" varchar(80),
	"medida" varchar(40),
	"serie" varchar(64),
	"status" "pneu_status" DEFAULT 'em_uso' NOT NULL,
	"instalado_em" timestamp with time zone,
	"odometro_instalacao" integer,
	"removido_em" timestamp with time zone,
	"odometro_remocao" integer,
	"km_vida_util" integer,
	"custo" numeric(12, 2),
	"sulco_mm" numeric(5, 2),
	"notas" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "vehicle_trips" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"vehicle_id" bigint NOT NULL,
	"condutor_tipo" varchar(16) DEFAULT 'person' NOT NULL,
	"condutor_id" bigint NOT NULL,
	"condutor_nome" varchar(255),
	"condutor_cnh" varchar(32),
	"condutor_cnh_categoria" varchar(8),
	"saida_em" timestamp with time zone DEFAULT now() NOT NULL,
	"saida_por" bigint,
	"odometro_saida" integer NOT NULL,
	"origem" varchar(200),
	"destino" varchar(200),
	"motivo" text,
	"location_id" bigint,
	"nivel_tanque_saida" "nivel_tanque",
	"observacao_saida" text,
	"foto_saida_url" text,
	"previsao_retorno" timestamp with time zone,
	"passageiros" integer,
	"retorno_em" timestamp with time zone,
	"retorno_por" bigint,
	"odometro_retorno" integer,
	"destino_real" varchar(200),
	"nivel_tanque_retorno" "nivel_tanque",
	"observacao_retorno" text,
	"foto_retorno_url" text,
	"avarias" text,
	"avaliacao_nota" integer,
	"avaliacao_observacao" text,
	"status" "viagem_status" DEFAULT 'em_andamento' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
DROP INDEX "bem_competencias_uq";--> statement-breakpoint
ALTER TABLE "bem_competencias" ADD COLUMN "bem_tipo" varchar(16) DEFAULT 'asset' NOT NULL;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "asset_tag" varchar(64);--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "situacao" "veiculo_situacao" DEFAULT 'disponivel' NOT NULL;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "loanable" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "cnh_categoria_exigida" varchar(8);--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "capacidade_tanque" numeric(8, 2);--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "consumo_referencia" numeric(6, 2);--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "conta_contabil_id" bigint;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "origem" "origem_bem" DEFAULT 'compra' NOT NULL;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "purchase_date" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "purchase_cost" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "valor_justo" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "vida_util_meses" integer;--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "valor_residual" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "vehicles" ADD COLUMN "inicio_depreciacao" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "people" ADD COLUMN "cnh" varchar(32);--> statement-breakpoint
ALTER TABLE "people" ADD COLUMN "cnh_categoria" varchar(8);--> statement-breakpoint
ALTER TABLE "people" ADD COLUMN "cnh_validade" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "vehicle_docs" ADD CONSTRAINT "vehicle_docs_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_docs" ADD CONSTRAINT "vehicle_docs_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_fines" ADD CONSTRAINT "vehicle_fines_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_fines" ADD CONSTRAINT "vehicle_fines_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_insurances" ADD CONSTRAINT "vehicle_insurances_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_insurances" ADD CONSTRAINT "vehicle_insurances_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_insurances" ADD CONSTRAINT "vehicle_insurances_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_parts" ADD CONSTRAINT "vehicle_parts_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_parts" ADD CONSTRAINT "vehicle_parts_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_parts" ADD CONSTRAINT "vehicle_parts_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_tires" ADD CONSTRAINT "vehicle_tires_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_tires" ADD CONSTRAINT "vehicle_tires_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "vehicle_docs_veic_idx" ON "vehicle_docs" USING btree ("vehicle_id","valido_ate");--> statement-breakpoint
CREATE INDEX "vehicle_docs_org_idx" ON "vehicle_docs" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "vehicle_fines_veic_idx" ON "vehicle_fines" USING btree ("vehicle_id","ocorrida_em");--> statement-breakpoint
CREATE INDEX "vehicle_fines_org_idx" ON "vehicle_fines" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "vehicle_insurances_veic_idx" ON "vehicle_insurances" USING btree ("vehicle_id","fim_vigencia");--> statement-breakpoint
CREATE INDEX "vehicle_insurances_org_idx" ON "vehicle_insurances" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "vehicle_parts_veic_idx" ON "vehicle_parts" USING btree ("vehicle_id","trocado_em");--> statement-breakpoint
CREATE INDEX "vehicle_parts_proxima_idx" ON "vehicle_parts" USING btree ("proxima_km","proxima_em");--> statement-breakpoint
CREATE INDEX "vehicle_parts_org_idx" ON "vehicle_parts" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "vehicle_tires_veic_idx" ON "vehicle_tires" USING btree ("vehicle_id","status");--> statement-breakpoint
CREATE INDEX "vehicle_tires_org_idx" ON "vehicle_tires" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "vehicle_trips_veic_idx" ON "vehicle_trips" USING btree ("vehicle_id","saida_em");--> statement-breakpoint
CREATE INDEX "vehicle_trips_org_idx" ON "vehicle_trips" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE INDEX "vehicle_trips_condutor_idx" ON "vehicle_trips" USING btree ("condutor_tipo","condutor_id");--> statement-breakpoint
CREATE UNIQUE INDEX "vehicle_trips_uma_aberta_uq" ON "vehicle_trips" USING btree ("vehicle_id") WHERE retorno_em is null and deleted_at is null and status = 'em_andamento';--> statement-breakpoint
CREATE UNIQUE INDEX "vehicles_org_tag_uq" ON "vehicles" USING btree ("organization_id","asset_tag");--> statement-breakpoint
CREATE INDEX "vehicles_situacao_idx" ON "vehicles" USING btree ("organization_id","situacao");--> statement-breakpoint
CREATE UNIQUE INDEX "bem_competencias_uq" ON "bem_competencias" USING btree ("bem_tipo","asset_id","competencia");