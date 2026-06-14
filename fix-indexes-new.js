const Database = require('better-sqlite3');
const db = new Database('career-canvas.db');

// Get all indices except auto-indices (primary keys/unique constraints automatically created)
const indices = db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name NOT LIKE 'sqlite_autoindex%'").all();

console.log('Found indices:', indices.length);

indices.forEach(idx => {
    try {
        console.log(`Dropping index: ${idx.name}`);
        db.prepare(`DROP INDEX IF EXISTS "${idx.name}"`).run();
    } catch (e) {
        console.error(`Failed to drop index ${idx.name}:`, e.message);
    }
});

console.log('Finished dropping custom indices.');
