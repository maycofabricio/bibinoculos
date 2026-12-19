CREATE TABLE scores (
 id INTEGER PRIMARY KEY,
 run TEXT NOT NULL UNIQUE,
 nickname TEXT NOT NULL CHECK(length(nickname) BETWEEN 1 AND 24),
 seconds INTEGER NOT NULL CHECK(seconds BETWEEN 1 AND 310)
);
--> statement-breakpoint
CREATE INDEX scores_order ON scores(seconds DESC, id ASC);
