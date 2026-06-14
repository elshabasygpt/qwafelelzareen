/**
 * سكريبت نقل البيانات من SQLite إلى MySQL
 * Data Migration Script: SQLite to MySQL
 */

import Database from 'better-sqlite3';
import mysql from 'mysql2/promise';

// إعدادات الاتصال
const SQLITE_PATH = './career-canvas.db';
const MYSQL_CONFIG = {
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'career_canvas',
};

// قائمة الجداول بالترتيب الصحيح (لمراعاة العلاقات)
const TABLES_ORDER = [
    'users',
    'site_settings',
    'pages',
    'menu_items',
    'trips',
    'trip_city_options',
    'trip_features',
    'bookings',
    'contacts',
    'company_info',
    'departure_cities',
    'fleet',
    'hotels',
    'gallery',
    'hero_sections',
    'services',
    'why_choose_us',
    'partners',
    'testimonials',
    'blog_categories',
    'blog_posts',
    'delegates',
    'pilgrims',
    'status_logs',
    'delegate_notifications',
    'delegate_payments',
    'transport_companies',
    'buses',
    'drivers',
    'bus_driver_assignments',
    'bus_trips',
    'bus_rentals',
    'bus_audit_logs',
];

// تحويل القيم من SQLite إلى MySQL
function convertValue(value: any, columnName: string): any {
    if (value === null || value === undefined) return null;

    // تحويل القيم المنطقية
    if (columnName.startsWith('is_') || columnName === 'show_price' || columnName === 'madinah_visit') {
        return value === 1 || value === true ? 1 : 0;
    }

    return value;
}

async function migrateData() {
    console.log('🔄 بدء عملية نقل البيانات من SQLite إلى MySQL...\n');

    // فتح اتصال SQLite
    const sqlite = new Database(SQLITE_PATH, { readonly: true });
    console.log('✅ تم الاتصال بـ SQLite');

    // فتح اتصال MySQL
    const mysqlConn = await mysql.createConnection(MYSQL_CONFIG);
    console.log('✅ تم الاتصال بـ MySQL\n');

    let totalRecords = 0;
    let successfulTables = 0;

    for (const tableName of TABLES_ORDER) {
        try {
            // قراءة البيانات من SQLite
            const rows = sqlite.prepare(`SELECT * FROM ${tableName}`).all();

            if (rows.length === 0) {
                console.log(`⏭️  ${tableName}: لا توجد بيانات`);
                continue;
            }

            // حذف البيانات الموجودة في MySQL (إن وجدت)
            await mysqlConn.execute(`DELETE FROM ${tableName}`);

            // الحصول على أسماء الأعمدة
            const columns = Object.keys(rows[0] as object);
            const placeholders = columns.map(() => '?').join(', ');
            const columnNames = columns.join(', ');

            // إدراج البيانات في MySQL
            for (const row of rows) {
                const values = columns.map(col => convertValue((row as any)[col], col));

                try {
                    await mysqlConn.execute(
                        `INSERT INTO ${tableName} (${columnNames}) VALUES (${placeholders})`,
                        values
                    );
                } catch (insertError: any) {
                    // تجاهل أخطاء المفاتيح المكررة
                    if (insertError.code !== 'ER_DUP_ENTRY') {
                        console.error(`   ⚠️ خطأ في إدراج صف في ${tableName}:`, insertError.message);
                    }
                }
            }

            console.log(`✅ ${tableName}: تم نقل ${rows.length} سجل`);
            totalRecords += rows.length;
            successfulTables++;

        } catch (error: any) {
            // الجدول قد لا يكون موجوداً في SQLite
            if (error.message.includes('no such table')) {
                console.log(`⏭️  ${tableName}: الجدول غير موجود في SQLite`);
            } else {
                console.error(`❌ ${tableName}: خطأ - ${error.message}`);
            }
        }
    }

    // إغلاق الاتصالات
    sqlite.close();
    await mysqlConn.end();

    console.log('\n========================================');
    console.log(`🎉 تم نقل البيانات بنجاح!`);
    console.log(`   📊 إجمالي السجلات: ${totalRecords}`);
    console.log(`   📁 الجداول المنقولة: ${successfulTables}`);
    console.log('========================================\n');
}

// تشغيل السكريبت
migrateData().catch(console.error);
