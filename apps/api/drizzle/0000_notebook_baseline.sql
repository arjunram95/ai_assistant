CREATE TYPE "public"."attempt_assistance" AS ENUM('none', 'hint', 'editorial', 'solution');--> statement-breakpoint
CREATE TYPE "public"."attempt_outcome" AS ENUM('solved', 'unsolved');--> statement-breakpoint
CREATE TYPE "public"."problem_difficulty" AS ENUM('easy', 'medium', 'hard');--> statement-breakpoint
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
CREATE TABLE "categories" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "categories_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "notebooks" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "notebooks_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "notes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "notes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" text NOT NULL,
	"content" text NOT NULL,
	"notebook_slug" text NOT NULL,
	"problem_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notes_problem_id_unique" UNIQUE("problem_id"),
	CONSTRAINT "notes_problem_matches_notebook" CHECK (("notes"."notebook_slug" = 'leetcode') = ("notes"."problem_id" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "problems" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "problems_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"leetcode_id" integer NOT NULL,
	"category_slug" text NOT NULL,
	"title" text NOT NULL,
	"slug" text,
	"difficulty" "problem_difficulty" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "problems_leetcode_id_unique" UNIQUE("leetcode_id"),
	CONSTRAINT "problems_positive_number" CHECK ("problems"."leetcode_id" > 0)
);
--> statement-breakpoint
CREATE TABLE "note_entries" (
	"note_id" integer NOT NULL,
	"study_entry_id" integer NOT NULL,
	CONSTRAINT "note_entries_note_id_study_entry_id_pk" PRIMARY KEY("note_id","study_entry_id")
);
--> statement-breakpoint
CREATE TABLE "study_entries" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "study_entries_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "study_entries_nonblank" CHECK ("study_entries"."content" ~ '[^[:space:]]')
);
--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_problem_id_problems_id_fk" FOREIGN KEY ("problem_id") REFERENCES "public"."problems"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_notebook_slug_notebooks_slug_fk" FOREIGN KEY ("notebook_slug") REFERENCES "public"."notebooks"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_problem_id_problems_id_fk" FOREIGN KEY ("problem_id") REFERENCES "public"."problems"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "problems" ADD CONSTRAINT "problems_category_slug_categories_slug_fk" FOREIGN KEY ("category_slug") REFERENCES "public"."categories"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note_entries" ADD CONSTRAINT "note_entries_note_id_notes_id_fk" FOREIGN KEY ("note_id") REFERENCES "public"."notes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note_entries" ADD CONSTRAINT "note_entries_study_entry_id_study_entries_id_fk" FOREIGN KEY ("study_entry_id") REFERENCES "public"."study_entries"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "notes_unique_title" ON "notes" USING btree ("notebook_slug",lower("title"));--> statement-breakpoint
CREATE INDEX "notes_by_study_entry" ON "note_entries" USING btree ("study_entry_id");