CREATE TYPE "public"."attempt_assistance" AS ENUM('none', 'hint', 'editorial', 'solution');--> statement-breakpoint
CREATE TYPE "public"."attempt_outcome" AS ENUM('solved', 'unsolved');--> statement-breakpoint
CREATE TABLE "attempts" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "attempts_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"problem_id" integer NOT NULL,
	"attempted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"outcome" "attempt_outcome" NOT NULL,
	"assistance" "attempt_assistance",
	"duration_minutes" integer,
	"score" integer,
	"observations" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "attempts_score_range" CHECK ("attempts"."score" between 0 and 100),
	CONSTRAINT "attempts_duration_nonnegative" CHECK ("attempts"."duration_minutes" >= 0)
);
--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_problem_id_problems_id_fk" FOREIGN KEY ("problem_id") REFERENCES "public"."problems"("id") ON DELETE no action ON UPDATE no action;