import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

async function seedTestData() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'career_canvas',
    });

    console.log('🔌 Connected to database');

    try {
        // 1. Add test drivers with login credentials
        console.log('\n📦 Adding test drivers...');

        const drivers = [
            { fullName: 'أحمد محمد العمري', nationalId: '1234567890', phone: '0501234567', username: 'driver1', password: await bcrypt.hash('123456', 10), status: 'active' },
            { fullName: 'خالد عبدالله السعيد', nationalId: '1234567891', phone: '0501234568', username: 'driver2', password: await bcrypt.hash('123456', 10), status: 'active' },
            { fullName: 'محمد علي الحربي', nationalId: '1234567892', phone: '0501234569', username: 'driver3', password: await bcrypt.hash('123456', 10), status: 'active' },
        ];

        for (const driver of drivers) {
            try {
                await connection.execute(
                    `INSERT INTO drivers (full_name, national_id, phone, username, password, status, residency_expiry, license_expiry) 
           VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 6 MONTH), DATE_ADD(NOW(), INTERVAL 1 YEAR))
           ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
                    [driver.fullName, driver.nationalId, driver.phone, driver.username, driver.password, driver.status]
                );
                console.log(`  ✅ Added driver: ${driver.fullName} (username: ${driver.username})`);
            } catch (e: any) {
                console.log(`  ⚠️ Driver ${driver.fullName}: ${e.message}`);
            }
        }

        // 2. Get a trip ID for collection points
        const [trips]: any = await connection.execute('SELECT id FROM trips LIMIT 1');
        let tripId = trips[0]?.id || null;

        if (!tripId) {
            // Create a sample trip if none exists
            console.log('\n📦 Creating sample trip...');
            const [result]: any = await connection.execute(
                `INSERT INTO trips (title, departure_date, return_date, departure_city, hotel_name, price, capacity, days_count, image) 
         VALUES ('رحلة عمرة رمضان', DATE_ADD(NOW(), INTERVAL 30 DAY), DATE_ADD(NOW(), INTERVAL 37 DAY), 'جدة', 'فندق الحرم', 5000, 50, 7, '/uploads/trip.jpg')`
            );
            tripId = result.insertId;
            console.log(`  ✅ Created trip with ID: ${tripId}`);
        }

        // 3. Get a bus trip ID
        const [busTrips]: any = await connection.execute('SELECT id FROM bus_trips LIMIT 1');
        let busTripId = busTrips[0]?.id || null;

        // 4. Add collection points
        console.log('\n📦 Adding collection points...');

        const collectionPoints = [
            { name: 'موقف البلد - جدة', locationUrl: 'https://maps.google.com/?q=21.5433,39.1728', latitude: 21.5433, longitude: 39.1728, expectedTime: '06:00', orderIndex: 1, expectedPassengers: 15 },
            { name: 'مول الياسمين - جدة', locationUrl: 'https://maps.google.com/?q=21.5811,39.1502', latitude: 21.5811, longitude: 39.1502, expectedTime: '06:30', orderIndex: 2, expectedPassengers: 20 },
            { name: 'محطة الحرمين - جدة', locationUrl: 'https://maps.google.com/?q=21.4858,39.1925', latitude: 21.4858, longitude: 39.1925, expectedTime: '07:00', orderIndex: 3, expectedPassengers: 10 },
        ];

        for (const point of collectionPoints) {
            try {
                await connection.execute(
                    `INSERT INTO collection_points (trip_id, bus_trip_id, name, location_url, latitude, longitude, expected_time, order_index, expected_passengers, status) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
           ON DUPLICATE KEY UPDATE name = VALUES(name)`,
                    [tripId, busTripId, point.name, point.locationUrl, point.latitude, point.longitude, point.expectedTime, point.orderIndex, point.expectedPassengers]
                );
                console.log(`  ✅ Added collection point: ${point.name}`);
            } catch (e: any) {
                console.log(`  ⚠️ Collection point ${point.name}: ${e.message}`);
            }
        }

        // 5. Add test pilgrims
        console.log('\n📦 Adding test pilgrims...');

        const pilgrims = [
            { fullName: 'عبدالله محمد الغامدي', nationalId: '2345678901', phone: '0512345678', nationality: 'سعودي', status: 'confirmed' },
            { fullName: 'فهد سعيد العتيبي', nationalId: '2345678902', phone: '0512345679', nationality: 'سعودي', status: 'confirmed' },
            { fullName: 'سالم علي الزهراني', nationalId: '2345678903', phone: '0512345680', nationality: 'سعودي', status: 'pending' },
            { fullName: 'ماجد عبدالرحمن القحطاني', nationalId: '2345678904', phone: '0512345681', nationality: 'سعودي', status: 'confirmed' },
            { fullName: 'ناصر حمد الدوسري', nationalId: '2345678905', phone: '0512345682', nationality: 'سعودي', status: 'confirmed' },
        ];

        const pilgrimIds: number[] = [];
        for (const pilgrim of pilgrims) {
            try {
                const [result]: any = await connection.execute(
                    `INSERT INTO pilgrims (full_name, national_id, phone, nationality, status, trip_id) 
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
                    [pilgrim.fullName, pilgrim.nationalId, pilgrim.phone, pilgrim.nationality, pilgrim.status, tripId]
                );
                pilgrimIds.push(result.insertId || result.affectedRows);
                console.log(`  ✅ Added pilgrim: ${pilgrim.fullName}`);
            } catch (e: any) {
                console.log(`  ⚠️ Pilgrim ${pilgrim.fullName}: ${e.message}`);
            }
        }

        // 6. Link pilgrims to collection points
        console.log('\n📦 Linking pilgrims to collection points...');

        const [points]: any = await connection.execute('SELECT id FROM collection_points LIMIT 3');
        if (points.length > 0 && pilgrimIds.length > 0) {
            for (let i = 0; i < pilgrimIds.length; i++) {
                const pointId = points[i % points.length].id;
                try {
                    await connection.execute(
                        `INSERT IGNORE INTO pilgrim_collection_points (pilgrim_id, collection_point_id, assigned_at) 
             VALUES (?, ?, NOW())`,
                        [pilgrimIds[i], pointId]
                    );
                } catch (e) {
                    // Ignore duplicates
                }
            }
            console.log(`  ✅ Linked ${pilgrimIds.length} pilgrims to collection points`);
        }

        // 7. Add test driver alerts
        console.log('\n📦 Adding test driver alerts...');

        const [driversResult]: any = await connection.execute('SELECT id FROM drivers LIMIT 1');
        const driverId = driversResult[0]?.id;

        if (driverId) {
            const alerts = [
                { alertType: 'absence', description: 'المعتمر عبدالله لم يحضر في الموعد المحدد', status: 'pending' },
                { alertType: 'bus_issue', description: 'مشكلة في التكييف تحتاج صيانة', status: 'resolved' },
                { alertType: 'residency', description: 'مستندات المعتمر غير مطابقة', status: 'pending' },
            ];

            for (const alert of alerts) {
                try {
                    await connection.execute(
                        `INSERT INTO driver_alerts (driver_id, alert_type, description, trip_id, status) 
             VALUES (?, ?, ?, ?, ?)`,
                        [driverId, alert.alertType, alert.description, tripId, alert.status]
                    );
                    console.log(`  ✅ Added alert: ${alert.alertType}`);
                } catch (e: any) {
                    console.log(`  ⚠️ Alert: ${e.message}`);
                }
            }
        }

        // 8. Add some boarding logs
        console.log('\n📦 Adding test boarding logs...');

        if (driverId && pilgrimIds.length > 0 && busTripId) {
            const [pointsForBoarding]: any = await connection.execute('SELECT id FROM collection_points LIMIT 1');
            const pointId = pointsForBoarding[0]?.id;

            if (pointId) {
                for (let i = 0; i < Math.min(3, pilgrimIds.length); i++) {
                    await connection.execute(
                        `INSERT INTO boarding_logs (pilgrim_id, bus_trip_id, collection_point_id, driver_id, status, latitude, longitude) 
             VALUES (?, ?, ?, ?, 'boarded', 21.5433, 39.1728)`,
                        [pilgrimIds[i], busTripId, pointId, driverId]
                    );
                }
                console.log(`  ✅ Added boarding logs for ${Math.min(3, pilgrimIds.length)} pilgrims`);
            }
        }

        console.log('\n✅ Test data seeding completed!');
        console.log('\n📋 Test Credentials:');
        console.log('   Driver Login: username=driver1, password=123456');
        console.log('   Driver Login: username=driver2, password=123456');
        console.log('   Driver Login: username=driver3, password=123456');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await connection.end();
    }
}

seedTestData();
