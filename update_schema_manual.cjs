const Database = require('better-sqlite3');
const db = new Database('career-canvas.db');

const columns = [
    { name: 'meta_title', definition: 'TEXT' },
    { name: 'meta_description', definition: 'TEXT' },
    { name: 'keywords', definition: 'TEXT' }
];

const tableInfo = db.prepare("PRAGMA table_info(blog_posts)").all();
const existingColumns = new Set(tableInfo.map(c => c.name));

columns.forEach(col => {
    if (!existingColumns.has(col.name)) {
        console.log(`Adding column ${col.name}...`);
        try {
            db.prepare(`ALTER TABLE blog_posts ADD COLUMN ${col.name} ${col.definition}`).run();
            console.log(`Successfully added ${col.name}`);
        } catch (e) {
            console.error(`Failed to add ${col.name}: ${e.message}`);
        }
    } else {
        console.log(`Column ${col.name} already exists.`);
    }
});

console.log("Schema check complete.");
