LOCK TABLE "messages" IN ACCESS EXCLUSIVE MODE;--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "messages") THEN
    RAISE EXCEPTION 'Export and clear existing messages before removing the table';
  END IF;
END $$;--> statement-breakpoint
DROP TABLE "messages";--> statement-breakpoint
DROP TYPE "public"."message_role";
