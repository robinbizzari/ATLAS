-- Base D1 d'Atlas. Les données géographiques et statistiques sont des fichiers statiques (public/data) ; ici, seulement ce qui change.
CREATE TABLE IF NOT EXISTS dossiers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  date TEXT NOT NULL,
  statut TEXT NOT NULL DEFAULT 'brouillon',
  titre TEXT NOT NULL,
  fil TEXT,
  sensible INTEGER NOT NULL DEFAULT 0,
  contenu TEXT NOT NULL,
  verification TEXT,
  raisons TEXT,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  publie_le TEXT
);
CREATE INDEX IF NOT EXISTS dossiers_statut_date ON dossiers (statut, date);
CREATE TABLE IF NOT EXISTS generation (
  date TEXT PRIMARY KEY,
  etape TEXT NOT NULL,
  etat TEXT NOT NULL DEFAULT '{}',
  journal TEXT NOT NULL DEFAULT '',
  maj_le TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS signalements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  page TEXT NOT NULL,
  message TEXT NOT NULL,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  traite INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS push_abos (
  endpoint TEXT PRIMARY KEY,
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS limites (
  cle TEXT PRIMARY KEY,
  nombre INTEGER NOT NULL,
  fenetre INTEGER NOT NULL
);
