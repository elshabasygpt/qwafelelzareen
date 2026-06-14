
import { db } from "./db";
import { hotels } from "@shared/schema";

const HOTELS_DATA = [
    {
        name: "فندق ساعة مكة فيرمونت",
        city: "Makkah",
        stars: 5,
        distanceToHaram: "0 متر (داخل الحرم)",
        description: "أيقونة الضيافة في مكة المكرمة، يتميز بإطلالات مباشرة على الكعبة المشرفة والحرم المكي. يوفر الفندق تجربة فاخرة لا تضاهى مع خدمات عالمية المستوى.",
        features: ["إطلالة مباشرة على الكعبة", "مصلى متصل بالحرم", "7 مطاعم عالمية", "نادي صحي وسبا", "خدمة غرف 24 ساعة"],
        images: ["https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80", "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80"],
        locationUrl: "https://maps.google.com/?q=Makkah+Clock+Royal+Tower"
    },
    {
        name: "فندق سويس أوتيل المقام",
        city: "Makkah",
        stars: 5,
        distanceToHaram: "50 متر",
        description: "يقع في قلب العالم الإسلامي، ويوفر إطلالات بانورامية خلابة على المدينة المقدسة. يتميز بمدخل مباشر إلى الحرم المكي عبر مجمع أبراج البيت.",
        features: ["مدخل مباشر للحرم", "إطلالات بانورامية", "مطاعم متنوعة", "مركز تسوق", "خدمات لرجال الأعمال"],
        images: ["https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80", "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&q=80"],
        locationUrl: "https://maps.google.com/?q=Swissotel+Al+Maqam+Makkah"
    },
    {
        name: "فندق بولمان زمزم المدينة",
        city: "Madinah",
        stars: 5,
        distanceToHaram: "150 متر",
        description: "يقع الفندق على بعد خطوات قليلة من المسجد النبوي الشريف، ويقدم مزيجاً فريداً من الروحانية والرفاهية العصرية.",
        features: ["قريب من الروضة الشريفة", "خدمة واي فاي سريعة", "مواقف سيارات", "مطعم الروشن", "قاعات اجتماعات"],
        images: ["https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80", "https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?auto=format&fit=crop&q=80"],
        locationUrl: "https://maps.google.com/?q=Pullman+Zamzam+Madina"
    },
    {
        name: "فندق أنوار المدينة موفنبيك",
        city: "Madinah",
        stars: 5,
        distanceToHaram: "50 متر",
        description: "أكبر فندق في المدينة المنورة مع مرافق واسعة ومتعددة. يعتبر الخيار الأمثل للعائلات والمجموعات الكبيرة لقربه الشديد من الحرم النبوي.",
        features: ["موقع متميز", "سعة استيعابية كبيرة", "4 مطاعم", "مركز تسوق متصل", "خدمة صف السيارات"],
        images: ["https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&q=80", "https://images.unsplash.com/photo-1518733057094-95b53143d2a7?auto=format&fit=crop&q=80"],
        locationUrl: "https://maps.google.com/?q=Anwar+Al+Madinah+Movenpick"
    }
];

async function seed() {
    console.log("Seeding hotels...");

    for (const hotel of HOTELS_DATA) {
        try {
            await db.insert(hotels).values({
                ...hotel,
                features: JSON.stringify(hotel.features), // Stringify standard arrays
                images: JSON.stringify(hotel.images),     // Stringify standard arrays
            });
            console.log(`Added hotel: ${hotel.name}`);
        } catch (error) {
            console.error(`Error adding hotel ${hotel.name}:`, error);
        }
    }

    console.log("Seeding complete!");
}

seed().catch(console.error);
