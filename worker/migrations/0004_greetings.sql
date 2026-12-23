-- The Strena gallery: greetings people chose to add from akiwip.work/strena.
-- Nothing is reviewed first; /admin/greetings removes one after the fact.
CREATE TABLE greetings (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  text        TEXT NOT NULL,
  sender      TEXT NOT NULL DEFAULT '',
  recipient   TEXT NOT NULL DEFAULT '',
  ip_hash     TEXT,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX greetings_ip_recent ON greetings (ip_hash, created_at);
