// Script to add delegate management tables
import Database from 'better-sqlite3';
import path from 'path';

const db = new Database(path.resolve('career-canvas.db'));

// Create delegates table
db.exec(`
  CREATE TABLE IF NOT EXISTS delegates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    national_id TEXT NOT NULL,
    phone TEXT NOT NULL,
    branch TEXT NOT NULL,
    commission_rate REAL NOT NULL DEFAULT 10,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

// Create pilgrims table
db.exec(`
  CREATE TABLE IF NOT EXISTS pilgrims (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    delegate_id INTEGER NOT NULL REFERENCES delegates(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    national_id TEXT NOT NULL,
    passport_number TEXT,
    nationality TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    gender TEXT NOT NULL DEFAULT 'male',
    birth_date TEXT,
    package_type TEXT NOT NULL,
    package_price REAL NOT NULL,
    departure_city TEXT NOT NULL,
    travel_date TEXT NOT NULL,
    return_date TEXT,
    hotel_name TEXT,
    room_type TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    status_reason TEXT,
    notes TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

// Create status_logs table
db.exec(`
  CREATE TABLE IF NOT EXISTS status_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pilgrim_id INTEGER NOT NULL REFERENCES pilgrims(id) ON DELETE CASCADE,
    old_status TEXT NOT NULL,
    new_status TEXT NOT NULL,
    reason TEXT,
    changed_by TEXT NOT NULL REFERENCES users(id),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

// Create delegate_notifications table
db.exec(`
  CREATE TABLE IF NOT EXISTS delegate_notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    delegate_id INTEGER NOT NULL REFERENCES delegates(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    related_id INTEGER,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

// Create delegate_payments table
db.exec(`
  CREATE TABLE IF NOT EXISTS delegate_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    delegate_id INTEGER NOT NULL REFERENCES delegates(id) ON DELETE CASCADE,
    amount REAL NOT NULL,
    type TEXT NOT NULL,
    description TEXT,
    created_by TEXT NOT NULL REFERENCES users(id),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log('✅ All delegate management tables created successfully!');

// Verify tables exist
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('delegates', 'pilgrims', 'status_logs', 'delegate_notifications', 'delegate_payments')").all();
console.log('Created tables:', tables.map(t => t.name));

db.close();
