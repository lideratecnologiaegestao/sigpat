ALTER TABLE "real_estate" ADD COLUMN "locador" varchar(200);--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "locador_contato" varchar(120);--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "contrato_inicio" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "contrato_fim" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "aluguel_valor" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "aluguel_dia_vencimento" integer;--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "reajuste_indice" varchar(32);--> statement-breakpoint
ALTER TABLE "real_estate" ADD COLUMN "contrato_notas" text;