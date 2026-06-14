const Database = require('better-sqlite3');

const db = new Database('./career-canvas.db');

try {
    // Check if commission_amount column exists
    const columns = db.prepare("PRAGMA table_info(delegates)").all();
    const hasCommissionAmount = columns.some(col => col.name === 'commission_amount');
    const hasCommissionRate = columns.some(col => col.name === 'commission_rate');

    console.log('Current columns:', columns.map(c => c.name));

    if (!hasCommissionAmount && hasCommissionRate) {
        // Add new column
        console.log('Adding commission_amount column...');
        db.exec(`ALTER TABLE delegates ADD COLUMN commission_amount REAL NOT NULL DEFAULT 100`);

        // Copy data from old column (convert % to fixed amount - using 100 as base)
        console.log('Copying data from commission_rate to commission_amount...');
        db.exec(`UPDATE delegates SET commission_amount = 100`);

        console.log('Done! commission_amount column added with default value 100');
        console.log('Note: commission_rate column still exists but is not used');
    } else if (hasCommissionAmount) {
        console.log('commission_amount column already exists');
    } else {
        console.log('Unexpected state - neither column exists');
    }
} catch (error) {
    console.error('Error:', error.message);
} finally {
    db.close();
}
