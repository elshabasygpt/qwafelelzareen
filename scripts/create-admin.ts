import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

async function createAdminUser() {
    const connection = await mysql.createConnection({
        host: process.env.MYSQL_HOST || 'localhost',
        user: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || '',
        database: process.env.MYSQL_DATABASE || 'career_canvas'
    });

    console.log('🔌 Connected to database');

    try {
        const username = 'admin';
        const password = 'admin';
        const hashedPassword = await bcrypt.hash(password, 10);
        const role = 'admin';

        console.log(`Creating admin user: ${username}`);

        // Check if user exists
        const [rows]: any = await connection.execute('SELECT * FROM users WHERE username = ?', [username]);

        if (rows.length > 0) {
            console.log('⚠️ Admin user already exists. Updating password...');
            await connection.execute(
                'UPDATE users SET password = ? WHERE username = ?',
                [hashedPassword, username]
            );
        } else {
            await connection.execute(
                `INSERT INTO users (id, username, password, role) VALUES (UUID(), ?, ?, ?)`,
                [username, hashedPassword, role]
            );
            console.log('✅ Admin user created successfully');
        }

    } catch (error) {
        console.error('❌ Error creating admin user:', error);
    } finally {
        await connection.end();
    }
}

createAdminUser();
