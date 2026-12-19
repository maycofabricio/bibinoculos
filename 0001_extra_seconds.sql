ALTER TABLE scores ADD COLUMN extra_seconds INTEGER NOT NULL DEFAULT 0 CHECK(extra_seconds BETWEEN 0 AND 50);
--> statement-breakpoint
CREATE INDEX scores_total ON scores((seconds + extra_seconds) DESC, id ASC);
