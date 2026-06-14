
import { db } from "./db";
import { menuItems } from "@shared/schema";

const defaultNavLinks = [
    { label: "الرئيسية", url: "/", order: 0, location: "header" },
    { label: "رحلاتنا", url: "/trips", order: 1, location: "header" },
    { label: "أسطولنا", url: "/fleet", order: 2, location: "header" },
    { label: "فنادقنا", url: "/hotels", order: 3, location: "header" },
    { label: "المعرض", url: "/gallery", order: 4, location: "header" },
    { label: "اتصل بنا", url: "/contact", order: 5, location: "header" },
    { label: "دخول الإدارة", url: "/admin/login", order: 6, location: "header" },
];

async function seedMenus() {
    console.log("Seeding default menu items...");
    try {
        await db.insert(menuItems).values(defaultNavLinks);
        console.log("Seeding complete!");
    } catch (error) {
        console.error("Error seeding menus:", error);
    }
    process.exit(0);
}

seedMenus();
