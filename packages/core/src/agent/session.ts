import Database from 'better-sqlite3';
import path from 'path';
import os from 'os';
import { Session } from '../types.js';

export class SessionManager {
  private db: Database.Database;

  constructor() {
    const dbDir = path.join(os.homedir(), '.atlas');
    const dbPath = path.join(dbDir, 'sessions.db');
    this.db = new Database(dbPath);
    this.initDb();
  }

  private initDb() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        title TEXT,
        model TEXT,
        provider TEXT,
        createdAt DATETIME,
        updatedAt DATETIME,
        messages JSON,
        metadata JSON
      )
    `);
    
    this.db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS sessions_fts USING fts5(
        title, 
        messages, 
        content='sessions', 
        content_rowid='rowid'
      )
    `);
  }

  createSession(session: Session): void {
    const stmt = this.db.prepare(`
      INSERT INTO sessions (id, title, model, provider, createdAt, updatedAt, messages, metadata)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      session.id,
      session.title,
      session.model,
      session.provider,
      session.createdAt.toISOString(),
      session.updatedAt.toISOString(),
      JSON.stringify(session.messages),
      JSON.stringify(session.metadata)
    );
  }

  saveSession(session: Session): void {
    const stmt = this.db.prepare(`
      UPDATE sessions 
      SET title = ?, model = ?, provider = ?, updatedAt = ?, messages = ?, metadata = ?
      WHERE id = ?
    `);
    
    stmt.run(
      session.title,
      session.model,
      session.provider,
      session.updatedAt.toISOString(),
      JSON.stringify(session.messages),
      JSON.stringify(session.metadata),
      session.id
    );
  }

  loadSession(id: string): Session | undefined {
    const stmt = this.db.prepare('SELECT * FROM sessions WHERE id = ?');
    const row = stmt.get(id) as any;
    
    if (!row) return undefined;
    
    return {
      ...row,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
      messages: JSON.parse(row.messages),
      metadata: JSON.parse(row.metadata)
    };
  }

  listSessions(): Session[] {
    const stmt = this.db.prepare('SELECT id, title, model, provider, createdAt, updatedAt FROM sessions ORDER BY updatedAt DESC');
    return stmt.all().map((row: any) => ({
      ...row,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
      messages: [],
      metadata: {}
    }));
  }

  searchSessions(query: string): Session[] {
    const stmt = this.db.prepare(`
      SELECT s.* FROM sessions s
      JOIN sessions_fts f ON s.rowid = f.rowid
      WHERE sessions_fts MATCH ?
      ORDER BY rank
    `);
    
    return stmt.all(query).map((row: any) => ({
      ...row,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
      messages: JSON.parse(row.messages),
      metadata: JSON.parse(row.metadata)
    }));
  }
}
