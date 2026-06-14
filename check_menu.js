const Database = require('better-sqlite3');
const db = new Database('career-canvas.db');
const items = db.prepare("SELECT * FROM menu_items WHERE position = 'header'").all();
console.log(JSON.stringify(items, null, 2));
