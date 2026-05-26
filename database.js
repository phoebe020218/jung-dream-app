// Uses Node.js 22+ built-in SQLite module (no npm package needed)
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const db = new DatabaseSync(path.join(__dirname, 'dreams.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS dreams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    waking_feeling TEXT,
    symbols TEXT,
    roles TEXT,
    emotions TEXT,
    analysis_json TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const stmtSave = db.prepare(`
  INSERT INTO dreams (date, title, content, waking_feeling, symbols, roles, emotions, analysis_json)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const stmtAll    = db.prepare(`SELECT * FROM dreams ORDER BY created_at DESC`);
const stmtDelete = db.prepare(`DELETE FROM dreams WHERE id = ?`);

module.exports = {
  saveDream(dream) {
    const result = stmtSave.run(
      dream.date,
      dream.title,
      dream.content,
      dream.waking_feeling || '',
      dream.symbols || '',
      dream.roles,
      dream.emotions,
      dream.analysis_json
    );
    return result.lastInsertRowid;
  },
  getAllDreams() {
    return stmtAll.all();
  },
  deleteDream(id) {
    stmtDelete.run(id);
  },
};
