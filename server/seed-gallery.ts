import { db } from './db';
import { gallery } from '../shared/schema';

async function seedGallery() {
    console.log('Seeding gallery...');

    const galleryData = [
        {
            title: 'زيارة الحرم المكي',
            type: 'image',
            url: 'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?auto=format&fit=crop&q=80',
            thumbnail: null,
            tripName: 'رحلة العمرة الروحانية',
            date: '15/01/2024',
        },
        {
            title: 'طواف حول الكعبة',
            type: 'image',
            url: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&q=80',
            thumbnail: null,
            tripName: 'رحلة العمرة الروحانية',
            date: '15/01/2024',
        },
        {
            title: 'المسجد النبوي الشريف',
            type: 'image',
            url: 'https://images.unsplash.com/photo-1591604129429-3a5e33bf8e92?auto=format&fit=crop&q=80',
            thumbnail: null,
            tripName: 'زيارة المدينة المنورة',
            date: '20/01/2024',
        },
        {
            title: 'القبة الخضراء',
            type: 'image',
            url: 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80',
            thumbnail: null,
            tripName: 'زيارة المدينة المنورة',
            date: '20/01/2024',
        },
        {
            title: 'مشهد ليلي للحرم',
            type: 'image',
            url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80',
            thumbnail: null,
            tripName: 'رحلة رمضان',
            date: '10/03/2024',
        },
        {
            title: 'جبل النور',
            type: 'image',
            url: 'https://images.unsplash.com/photo-1590490447854-3b652b14f126?auto=format&fit=crop&q=80',
            thumbnail: null,
            tripName: 'جولة المعالم',
            date: '25/02/2024',
        },
    ];

    try {
        // Check if gallery is already seeded
        const existingItems = await db.select().from(gallery);
        if (existingItems.length > 0) {
            console.log('Gallery already has items, skipping seed');
            return;
        }

        for (const item of galleryData) {
            await db.insert(gallery).values(item);
        }

        console.log(`Seeded ${galleryData.length} gallery items successfully!`);
    } catch (error) {
        console.error('Error seeding gallery:', error);
        throw error;
    }
}

seedGallery()
    .then(() => {
        console.log('Gallery seed completed');
        process.exit(0);
    })
    .catch((error) => {
        console.error('Gallery seed failed:', error);
        process.exit(1);
    });
