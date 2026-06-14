import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

export async function initializeDatabase() {
  try {
    // Check if admin user already exists
    const [existingAdmin] = await db
      .select()
      .from(users)
      .where(eq(users.username, "admin"));

    if (existingAdmin) {
      console.log("Admin user already exists");
      return;
    }

    // Create default admin user
    await db.insert(users).values({
      username: "admin",
      password: "123456", // Default password (change this in production!)
    });

    console.log("Default admin user created: username=admin, password=123456");
  } catch (error) {
    console.error("Error initializing database:", error);
  }
}
