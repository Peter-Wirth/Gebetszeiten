CREATE TABLE nutzer (
  uuid TEXT PRIMARY KEY,
  aufrufe INTEGER NOT NULL,
  erster_aufruf TEXT NOT NULL,
  letzter_aufruf TEXT NOT NULL
);
