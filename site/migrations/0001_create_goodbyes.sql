CREATE TABLE goodbyes (
  id INTEGER PRIMARY KEY,
  reason TEXT NOT NULL,
  detail TEXT NOT NULL,
  answered_on TEXT NOT NULL DEFAULT (date('now'))
);
