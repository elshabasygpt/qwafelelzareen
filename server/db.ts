import * as schema from "@shared/schema";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

let db: any;

// MySQL Connection Configuration
const mysqlConfig = {
  host: process.env.MYSQL_HOST || "localhost",
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "career_canvas",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// Create MySQL connection pool
const pool = mysql.createPool(mysqlConfig);

// Initialize Drizzle with MySQL
db = drizzle(pool, { schema, mode: "default" });

console.log(`Connected to MySQL database: ${mysqlConfig.database}`);

export { db };
