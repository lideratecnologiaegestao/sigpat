CREATE TYPE "public"."grupo_conta" AS ENUM('imobilizado', 'depreciacao_acumulada', 'despesa_depreciacao', 'receita_doacao', 'patrimonio', 'outro');--> statement-breakpoint
CREATE TYPE "public"."natureza_juridica" AS ENUM('ltda', 'sa', 'eireli', 'empresario_individual', 'mei', 'associacao', 'fundacao', 'igreja', 'cooperativa', 'outra');--> statement-breakpoint
CREATE TYPE "public"."natureza_saldo" AS ENUM('devedora', 'credora');--> statement-breakpoint
CREATE TYPE "public"."origem_bem" AS ENUM('compra', 'doacao', 'comodato', 'permuta', 'producao_propria', 'outra');--> statement-breakpoint
CREATE TYPE "public"."regime_tributario" AS ENUM('simples', 'presumido', 'real', 'imune', 'isenta');--> statement-breakpoint
CREATE TABLE "bem_competencias" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"asset_id" bigint NOT NULL,
	"competencia" varchar(7) NOT NULL,
	"custo_original" numeric(15, 2) DEFAULT '0' NOT NULL,
	"depreciacao_mes" numeric(15, 2) DEFAULT '0' NOT NULL,
	"depreciacao_acumulada" numeric(15, 2) DEFAULT '0' NOT NULL,
	"valor_contabil" numeric(15, 2) DEFAULT '0' NOT NULL,
	"indice_codigo" varchar(24),
	"variacao_aplicada" numeric(9, 6),
	"custo_atualizado" numeric(15, 2),
	"valor_atualizado" numeric(15, 2),
	"fechada_em" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "contas_contabeis" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"parent_id" bigint,
	"codigo" varchar(32) NOT NULL,
	"nome" varchar(200) NOT NULL,
	"grupo" "grupo_conta" DEFAULT 'outro' NOT NULL,
	"natureza" "natureza_saldo" DEFAULT 'devedora' NOT NULL,
	"permite_lancamento" boolean DEFAULT false NOT NULL,
	"taxa_depreciacao_anual" numeric(5, 2),
	"conta_depreciacao_id" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "fechamentos" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"competencia" varchar(7) NOT NULL,
	"bens_processados" integer DEFAULT 0 NOT NULL,
	"total_depreciacao" numeric(15, 2) DEFAULT '0' NOT NULL,
	"total_contabil" numeric(15, 2) DEFAULT '0' NOT NULL,
	"total_atualizado" numeric(15, 2) DEFAULT '0' NOT NULL,
	"observacao" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "indice_valores" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"indice_id" bigint NOT NULL,
	"competencia" varchar(7) NOT NULL,
	"variacao" numeric(9, 6) NOT NULL,
	"fonte" varchar(120),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE TABLE "indices_economicos" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"organization_id" bigint NOT NULL,
	"codigo" varchar(24) NOT NULL,
	"nome" varchar(160) NOT NULL,
	"descricao" text,
	"ativo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "natureza_juridica" "natureza_juridica" DEFAULT 'outra' NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "regime_tributario" "regime_tributario" DEFAULT 'simples' NOT NULL;--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "conta_contabil_id" bigint;--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "indice_id" bigint;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "conta_contabil_id" bigint;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "origem" "origem_bem" DEFAULT 'compra' NOT NULL;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "valor_justo" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "vida_util_meses" integer;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "valor_residual" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "inicio_depreciacao" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "bem_competencias" ADD CONSTRAINT "bem_competencias_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_contabeis" ADD CONSTRAINT "contas_contabeis_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_contabeis" ADD CONSTRAINT "contas_contabeis_parent_id_contas_contabeis_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."contas_contabeis"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fechamentos" ADD CONSTRAINT "fechamentos_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "indice_valores" ADD CONSTRAINT "indice_valores_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "indice_valores" ADD CONSTRAINT "indice_valores_indice_id_indices_economicos_id_fk" FOREIGN KEY ("indice_id") REFERENCES "public"."indices_economicos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "indices_economicos" ADD CONSTRAINT "indices_economicos_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "bem_competencias_uq" ON "bem_competencias" USING btree ("asset_id","competencia");--> statement-breakpoint
CREATE INDEX "bem_competencias_org_idx" ON "bem_competencias" USING btree ("organization_id","competencia");--> statement-breakpoint
CREATE UNIQUE INDEX "contas_codigo_uq" ON "contas_contabeis" USING btree ("organization_id","codigo");--> statement-breakpoint
CREATE INDEX "contas_org_idx" ON "contas_contabeis" USING btree ("organization_id","deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "fechamentos_uq" ON "fechamentos" USING btree ("organization_id","competencia");--> statement-breakpoint
CREATE UNIQUE INDEX "indice_valores_uq" ON "indice_valores" USING btree ("indice_id","competencia");--> statement-breakpoint
CREATE UNIQUE INDEX "indices_codigo_uq" ON "indices_economicos" USING btree ("organization_id","codigo");