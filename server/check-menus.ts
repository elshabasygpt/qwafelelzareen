
import { db } from "./db";
import { menuItems } from "@shared/schema";

async function checkMenus() {
    const items = await db.select().from(menuItems);
    console.log("Existing Menu Items:", JSON.stringify(items, null, 2));
    process.exit(0);
}

checkMenus();
