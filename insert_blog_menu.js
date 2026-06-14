import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve('career-canvas.db');
console.log('Opening database at:', dbPath);

const db = new Database(dbPath);

const label = 'المدونة';
const url = '/blog';

// Check if it exists in header
const existing = db.prepare("SELECT * FROM menu_items WHERE url = ? AND position = 'header'").get(url);

if (!existing) {
    // Find max order
    const maxOrder = db.prepare("SELECT MAX(`order`) as maxOrder FROM menu_items WHERE position = 'header'").get();
    const nextOrder = (maxOrder?.maxOrder || 0) + 1;

    // Insert
    // Use 1 for is_active (sqlite stores booleans as 0/1 usually, or text. Schema defines it as boolean, so 0/1 is safe)
    const stmt = db.prepare("INSERT INTO menu_items (label, url, position, `order`, is_active) VALUES (?, ?, ?, ?, ?)");
    const info = stmt.run(label, url, 'header', nextOrder, 1);

    console.log('Inserted Blog menu item:', info);
} else {
    console.log('Blog menu item already exists:', existing);

    // Force update to make sure it's active and label is correct
    db.prepare("UPDATE menu_items SET is_active = 1, label = ? WHERE id = ?").run(label, existing.id);
    console.log('Updated existing item to be active.');
}
