CREATE TABLE "audit_outbox" (
	"id" bigint PRIMARY KEY NOT NULL,
	"organization_id" bigint,
	"table_name" varchar(120) NOT NULL,
	"record_id" bigint,
	"action" "audit_action" NOT NULL,
	"old_data" jsonb,
	"new_data" jsonb,
	"changed_fields" text[],
	"actor_id" bigint,
	"actor_ip" varchar(64),
	"actor_user_agent" text,
	"request_id" varchar(64),
	"occurred_at" timestamp with time zone NOT NULL,
	"enfileirado_em" timestamp with time zone DEFAULT now() NOT NULL
);
