import express from 'express';
import Database from 'better-sqlite3';
import { customAlphabet } from 'nanoid';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize app
const app = express();
app.use(express.json());

// Static frontend
app.use(express.static(path.join(__dirname, 'public')));

// Initialize DB
const db = new Database(path.join(__dirname, 'live-session.db'));
db.pragma('journal_mode = WAL');

db.prepare(`
  CREATE TABLE IF NOT EXISTS live_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type VARCHAR(32) NOT NULL,
    unique_id VARCHAR(255) NOT NULL UNIQUE,
    userurl TEXT NOT NULL
  )
`).run();

// NanoID generator (URL-friendly, 12 chars)
const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 12);

// Helpers
function buildSessionUrl(req, uniqueId) {
  const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'http');
  const host = req.get('host');
  return `${proto}://${host}/s/${uniqueId}`;
}

// Create session
app.post('/api/sessions', (req, res) => {
  try {
    const uniqueId = nanoid();
    const userurl = buildSessionUrl(req, uniqueId);
    const type = 'admin';

    const stmt = db.prepare(
      'INSERT INTO live_sessions (type, unique_id, userurl) VALUES (?, ?, ?)' 
    );
    const info = stmt.run(type, uniqueId, userurl);

    const created = db.prepare('SELECT * FROM live_sessions WHERE id = ?').get(info.lastInsertRowid);
    return res.status(201).json({
      success: true,
      session: created
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to create session' });
  }
});

// Fetch session by unique_id
app.get('/api/sessions/:uniqueId', (req, res) => {
  const { uniqueId } = req.params;
  const session = db.prepare('SELECT * FROM live_sessions WHERE unique_id = ?').get(uniqueId);
  if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
  return res.json({ success: true, session });
});

// Student route serves the same frontend
app.get('/s/:uniqueId', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Fallback to index for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Live Session app running on http://localhost:${PORT}`);
});


