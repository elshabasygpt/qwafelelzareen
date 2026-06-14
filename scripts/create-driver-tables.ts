import mysql from 'mysql2/promise';

async function createDriverSystemTables() {
    const connection = await mysql.createConnection({
        host: process.env.MYSQL_HOST || 'localhost',
        user: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || '',
        database: process.env.MYSQL_DATABASE || 'career_canvas'
    });

    console.log('Creating Driver Management System tables...');

    try {
        // Update drivers table to add new columns
        console.log('Updating drivers table...');
        await connection.execute(`
            ALTER TABLE drivers 
            ADD COLUMN IF NOT EXISTS username VARCHAR(100),
            ADD COLUMN IF NOT EXISTS password VARCHAR(255),
            ADD COLUMN IF NOT EXISTS language_preference VARCHAR(10) DEFAULT 'ar'
        `).catch(() => {
            console.log('Columns may already exist in drivers table');
        });

        // Create collection_points table
        console.log('Creating collection_points table...');
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS collection_points (
                id INT PRIMARY KEY AUTO_INCREMENT,
                trip_id INT NOT NULL,
                bus_trip_id INT,
                name VARCHAR(255) NOT NULL,
                location_url VARCHAR(500),
                latitude DOUBLE,
                longitude DOUBLE,
                expected_time VARCHAR(50),
                order_index INT NOT NULL DEFAULT 0,
                expected_passengers INT DEFAULT 0,
                status VARCHAR(20) NOT NULL DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
                FOREIGN KEY (bus_trip_id) REFERENCES bus_trips(id) ON DELETE SET NULL
            )
        `);

        // Create pilgrim_collection_points table
        console.log('Creating pilgrim_collection_points table...');
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS pilgrim_collection_points (
                id INT PRIMARY KEY AUTO_INCREMENT,
                pilgrim_id INT NOT NULL,
                collection_point_id INT NOT NULL,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (pilgrim_id) REFERENCES pilgrims(id) ON DELETE CASCADE,
                FOREIGN KEY (collection_point_id) REFERENCES collection_points(id) ON DELETE CASCADE
            )
        `);

        // Create boarding_logs table
        console.log('Creating boarding_logs table...');
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS boarding_logs (
                id INT PRIMARY KEY AUTO_INCREMENT,
                pilgrim_id INT NOT NULL,
                trip_id INT NOT NULL,
                bus_trip_id INT,
                bus_id INT,
                driver_id INT,
                collection_point_id INT,
                boarding_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                gps_latitude DOUBLE,
                gps_longitude DOUBLE,
                status VARCHAR(20) NOT NULL DEFAULT 'boarded',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (pilgrim_id) REFERENCES pilgrims(id) ON DELETE CASCADE,
                FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
                FOREIGN KEY (bus_trip_id) REFERENCES bus_trips(id) ON DELETE SET NULL,
                FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE SET NULL,
                FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL,
                FOREIGN KEY (collection_point_id) REFERENCES collection_points(id) ON DELETE SET NULL
            )
        `);

        // Create driver_alerts table
        console.log('Creating driver_alerts table...');
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS driver_alerts (
                id INT PRIMARY KEY AUTO_INCREMENT,
                driver_id INT NOT NULL,
                trip_id INT,
                bus_trip_id INT,
                pilgrim_id INT,
                alert_type VARCHAR(50) NOT NULL,
                description TEXT NOT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'pending',
                rejection_reason TEXT,
                resolved_by VARCHAR(36),
                resolved_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE,
                FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL,
                FOREIGN KEY (bus_trip_id) REFERENCES bus_trips(id) ON DELETE SET NULL,
                FOREIGN KEY (pilgrim_id) REFERENCES pilgrims(id) ON DELETE SET NULL,
                FOREIGN KEY (resolved_by) REFERENCES users(id)
            )
        `);

        // Create driver_audit_logs table
        console.log('Creating driver_audit_logs table...');
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS driver_audit_logs (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_type VARCHAR(20) NOT NULL,
                user_id VARCHAR(36) NOT NULL,
                action_type VARCHAR(50) NOT NULL,
                entity_type VARCHAR(50) NOT NULL,
                entity_id INT,
                details TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('✅ All Driver Management System tables created successfully!');
    } catch (error) {
        console.error('Error creating tables:', error);
    } finally {
        await connection.end();
    }
}

createDriverSystemTables();
