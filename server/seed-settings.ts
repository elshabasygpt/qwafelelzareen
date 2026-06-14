import { db } from "./db";
import { siteSettings } from "@shared/schema";

async function seedSettings() {
    console.log("Seeding site settings...");

    const defaultSettings = [
        // Branding
        { key: "site_title", value: "قوافل الزائرين", type: "text", group: "branding", label: "اسم الموقع" },
        { key: "site_tagline", value: "لخدمات العمرة والنقل", type: "text", group: "branding", label: "الشعار" },

        // Contact
        { key: "site_phone", value: "0500000000", type: "text", group: "contact", label: "رقم الهاتف" },
        { key: "site_email", value: "info@qawafil.com", type: "text", group: "contact", label: "البريد الإلكتروني" },
        { key: "site_address", value: "المملكة العربية السعودية - أبها", type: "text", group: "contact", label: "العنوان الكامل" },
        { key: "site_address_short", value: "المملكة العربية السعودية", type: "text", group: "contact", label: "العنوان المختصر" },

        // Social
        { key: "twitter_url", value: "", type: "text", group: "social", label: "رابط Twitter" },
        { key: "instagram_url", value: "", type: "text", group: "social", label: "رابط Instagram" },
        { key: "whatsapp_url", value: "https://wa.me/966500000000", type: "text", group: "social", label: "رابط WhatsApp" },

        // General
        { key: "footer_description", value: "نسعى لتقديم أفضل خدمات النقل والعمرة لضيوف الرحمن، مع التركيز على الراحة والأمان والاحترافية.", type: "text", group: "general", label: "وصف Footer" },
        { key: "about_us", value: "تأسست مؤسسة قوافل الزائرين برؤية واضحة تهدف إلى تيسير رحلة ضيوف الرحمن، وتقديم خدمات نقل وإقامة تليق بمقام الزائر الكريم.", type: "text", group: "general", label: "نبذة عن الشركة" },
    ];

    try {
        for (const setting of defaultSettings) {
            // Check if setting already exists
            const existing = await db.select().from(siteSettings).where(eq(siteSettings.key, setting.key));

            if (existing.length === 0) {
                await db.insert(siteSettings).values(setting);
                console.log(`Added setting: ${setting.key}`);
            } else {
                console.log(`Setting ${setting.key} already exists, skipping`);
            }
        }

        console.log("Settings seed completed successfully!");
    } catch (error) {
        console.error("Error seeding settings:", error);
        throw error;
    }
}

// Need to import eq
import { eq } from "drizzle-orm";

seedSettings()
    .then(() => {
        console.log("Seed script finished");
        process.exit(0);
    })
    .catch((error) => {
        console.error("Seed script failed:", error);
        process.exit(1);
    });
