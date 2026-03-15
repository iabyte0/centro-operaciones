import { createClient } from '@libsql/client';
import fs from 'fs';
import path from 'path';

let client = null;

export function getDb() {
  if (!client) {
    const url = process.env.TURSO_DATABASE_URL || 'file:data/centro.db';

    // Ensure directory exists for local file-based SQLite
    if (url.startsWith('file:')) {
      const filePath = url.replace('file:', '');
      const dir = path.dirname(path.resolve(process.cwd(), filePath));
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }

    client = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
    });
    // Run init in background — tables created on first query if needed
    initializeDatabase(client);
  }
  return client;
}

async function initializeDatabase(db) {
  try {
    await db.executeMultiple(`
      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT DEFAULT '',
        color TEXT DEFAULT '#6366f1',
        icon TEXT DEFAULT 'folder',
        archived INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pendiente' CHECK(status IN ('pendiente','en_progreso','revision','terminado')),
        priority TEXT NOT NULL DEFAULT 'media' CHECK(priority IN ('alta','media','baja')),
        assignee TEXT DEFAULT 'yo',
        project_id INTEGER,
        created_at TEXT DEFAULT (datetime('now')),
        completed_at TEXT,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS scheduled_tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT DEFAULT '',
        frequency TEXT NOT NULL DEFAULT 'unica' CHECK(frequency IN ('unica','diaria','semanal','mensual','personalizada')),
        cron_expression TEXT DEFAULT '',
        scheduled_time TEXT NOT NULL,
        scheduled_date TEXT,
        day_of_week INTEGER,
        day_of_month INTEGER,
        active INTEGER DEFAULT 1,
        last_executed TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS memories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT DEFAULT '',
        category TEXT NOT NULL DEFAULT 'nota' CHECK(category IN ('conversacion','decision','insight','nota')),
        project_id INTEGER,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS long_term_memory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT DEFAULT '',
        updated_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT DEFAULT '',
        category TEXT DEFAULT 'otro',
        project_id INTEGER,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS document_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
      );

      INSERT OR IGNORE INTO document_categories (name) VALUES ('planificacion');
      INSERT OR IGNORE INTO document_categories (name) VALUES ('arquitectura');
      INSERT OR IGNORE INTO document_categories (name) VALUES ('prd');
      INSERT OR IGNORE INTO document_categories (name) VALUES ('newsletter');
      INSERT OR IGNORE INTO document_categories (name) VALUES ('contenido');
      INSERT OR IGNORE INTO document_categories (name) VALUES ('otro');
    `);
  } catch (err) {
    console.error('DB init error:', err);
  }
}

// Helper: ensure DB is initialized before queries
let initPromise = null;
export async function ensureDb() {
  const db = getDb();
  if (!initPromise) {
    initPromise = initializeDatabase(db);
  }
  await initPromise;
  return db;
}
