ALTER TABLE "study_entries" ADD COLUMN "idempotency_key" uuid;--> statement-breakpoint
ALTER TABLE "study_entries" ADD COLUMN "request_hash" text;--> statement-breakpoint
ALTER TABLE "study_entries" ADD CONSTRAINT "study_entries_idempotency_key_unique" UNIQUE("idempotency_key");