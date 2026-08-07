CREATE TABLE "capture_sessions" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"token" varchar(64) NOT NULL,
	"organization_id" bigint NOT NULL,
	"destino" varchar(120) NOT NULL,
	"rotulo" varchar(200),
	"photo_path" text,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" bigint,
	"updated_by" bigint,
	"deleted_at" timestamp with time zone,
	"deleted_by" bigint
);
--> statement-breakpoint
CREATE UNIQUE INDEX "capture_sessions_token_uq" ON "capture_sessions" USING btree ("token");--> statement-breakpoint
CREATE INDEX "capture_sessions_exp_idx" ON "capture_sessions" USING btree ("expires_at");