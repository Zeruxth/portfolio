-- the number printed on the card, in order. 001 to 012 are the examples on the page
ALTER TABLE greetings ADD COLUMN no INTEGER;
UPDATE greetings SET no = 12 + (SELECT COUNT(*) FROM greetings AS g WHERE g.id <= greetings.id);
CREATE UNIQUE INDEX greetings_no ON greetings (no);
