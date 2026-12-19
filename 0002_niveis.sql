ALTER TABLE scores ADD COLUMN difficulty TEXT NOT NULL DEFAULT 'medio' CHECK(difficulty IN ('facil','medio','dificil'));
--> statement-breakpoint
ALTER TABLE scores ADD COLUMN easy_bonus INTEGER NOT NULL DEFAULT 0 CHECK(easy_bonus BETWEEN 0 AND 350);
--> statement-breakpoint
CREATE INDEX scores_level_time ON scores(difficulty,(seconds+extra_seconds+easy_bonus) DESC,id ASC);
