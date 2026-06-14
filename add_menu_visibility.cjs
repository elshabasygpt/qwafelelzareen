const Database = require('better-sqlite3');
const db = new Database('career-canvas.db');

try {
    console.log('Adding is_visible column to menu_items...');
    db.prepare('ALTER TABLE menu_items ADD COLUMN is_visible INTEGER NOT NULL DEFAULT 1').run();
    console.log('Successfully added is_visible column.');
} catch (e) {
    if (e.message.includes('duplicate column name')) {
        console.log('Column is_visible already exists.');
    } else {
        console.error('Error adding column:', e.message);
    }
}
