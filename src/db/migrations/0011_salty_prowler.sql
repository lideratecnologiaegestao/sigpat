ALTER TABLE "role_permissions" ADD COLUMN "created_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD COLUMN "created_by" bigint;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD COLUMN "updated_by" bigint;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD COLUMN "deleted_by" bigint;--> statement-breakpoint
ALTER TABLE "user_roles" ADD COLUMN "created_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "user_roles" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "user_roles" ADD COLUMN "created_by" bigint;--> statement-breakpoint
ALTER TABLE "user_roles" ADD COLUMN "updated_by" bigint;--> statement-breakpoint
ALTER TABLE "user_roles" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "user_roles" ADD COLUMN "deleted_by" bigint;