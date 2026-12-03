-- Schéma de la base D1 « billionaire-db » (créé aussi automatiquement par le Worker au premier appel).
CREATE TABLE IF NOT EXISTS players (room TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (room, id));
CREATE INDEX IF NOT EXISTS players_room_ts ON players (room, ts);
CREATE TABLE IF NOT EXISTS kv_imported (room TEXT PRIMARY KEY, ts INTEGER NOT NULL);
