CREATE TABLE "audit_log" (
	"id" bigint PRIMARY KEY NOT NULL,
	"ordem_chegada" bigint GENERATED ALWAYS AS IDENTITY (sequence name "audit_log_ordem_chegada_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"organization_id" bigint,
	"table_name" varchar(120) NOT NULL,
	"record_id" bigint,
	"action" varchar(32) NOT NULL,
	"old_data" jsonb,
	"new_data" jsonb,
	"changed_fields" text[],
	"actor_id" bigint,
	"actor_ip" varchar(64),
	"actor_user_agent" text,
	"request_id" varchar(64),
	"occurred_at" timestamp with time zone NOT NULL,
	"recebido_em" timestamp with time zone DEFAULT now() NOT NULL,
	"hash_anterior" char(64),
	"hash" char(64)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "audit_log_ordem_chegada_uq" ON "audit_log" USING btree ("ordem_chegada");--> statement-breakpoint
CREATE INDEX "audit_log_table_record_idx" ON "audit_log" USING btree ("table_name","record_id","occurred_at");--> statement-breakpoint
CREATE INDEX "audit_log_org_idx" ON "audit_log" USING btree ("organization_id","occurred_at");--> statement-breakpoint
CREATE INDEX "audit_log_actor_idx" ON "audit_log" USING btree ("actor_id","occurred_at");