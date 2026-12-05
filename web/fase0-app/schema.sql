-- fase0.app · D1
CREATE TABLE IF NOT EXISTS signups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  via TEXT NOT NULL CHECK (via IN ('email','tel')),
  contact TEXT NOT NULL UNIQUE,
  habit TEXT,
  source TEXT NOT NULL DEFAULT 'club'
);
-- Visitas agregadas: sin IP, sin cookies, sin identificadores.
CREATE TABLE IF NOT EXISTS visits (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path)
);
