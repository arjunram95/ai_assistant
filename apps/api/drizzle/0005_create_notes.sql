CREATE TABLE "notebooks" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "notes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" text NOT NULL,
	"content" text NOT NULL,
	"category_slug" text NOT NULL,
	"problem_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notes_problem_id_unique" UNIQUE("problem_id")
);
--> statement-breakpoint
INSERT INTO "notebooks" ("slug", "name") VALUES ('dsa', 'Data Structures & Algorithms');--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "notebook_slug" text;--> statement-breakpoint
UPDATE "categories" SET "notebook_slug" = 'dsa';--> statement-breakpoint
ALTER TABLE "categories" ALTER COLUMN "notebook_slug" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_category_slug_categories_slug_fk" FOREIGN KEY ("category_slug") REFERENCES "public"."categories"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_problem_id_problems_id_fk" FOREIGN KEY ("problem_id") REFERENCES "public"."problems"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_notebook_slug_notebooks_slug_fk" FOREIGN KEY ("notebook_slug") REFERENCES "public"."notebooks"("slug") ON DELETE no action ON UPDATE no action;