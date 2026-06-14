import { db } from "./db";
import { heroSections } from "@shared/schema";

async function seedHeroSections() {
    console.log("Seeding hero sections...");

    const heroSectionsData = [
        {
            page: "home",
            title: "مؤسسة قوافل الزائرين",
            subtitle: "رحلتك إلى بيت الله الحرام تبدأ من هنا. خدمة متميزة، راحة تامة، وأسعار منافسة.",
            backgroundImage: "@assets/generated_images/panoramic_view_of_the_holy_kaaba_in_mecca_with_golden_lighting..png",
            primaryButtonText: "استعرض الرحلات",
            primaryButtonLink: "/trips",
            secondaryButtonText: "خدماتنا",
            secondaryButtonLink: "#services",
            isActive: 1,
            order: 0,
        },
    ];

    try {
        // Check if hero sections already exist
        const existingItems = await db.select().from(heroSections);
        if (existingItems.length > 0) {
            console.log("Hero sections already exist, skipping seed");
            return;
        }

        for (const item of heroSectionsData) {
            await db.insert(heroSections).values(item);
        }

        console.log(`Seeded ${heroSectionsData.length} hero section(s) successfully!`);
    } catch (error) {
        console.error("Error seeding hero sections:", error);
        throw error;
    }
}

seedHeroSections()
    .then(() => {
        console.log("Hero sections seed completed");
        process.exit(0);
    })
    .catch((error) => {
        console.error("Hero sections seed failed:", error);
        process.exit(1);
    });
