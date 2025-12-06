import hotelImage from "@assets/stock_images/luxury_hotel_room_in_54ed2721.jpg";
import { Star, MapPin } from "lucide-react";

export function HotelsSection() {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-4">فنادقنا المختارة</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">ننتقي لكم أفضل الفنادق في مكة المكرمة والمدينة المنورة، بمواقع استراتيجية وخدمات راقية</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <HotelCard 
            image={hotelImage}
            name="سويس أوتيل المقام"
            location="مكة المكرمة - وقف الملك عبدالعزيز"
            stars={5}
          />
          <HotelCard 
            image="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80"
            name="بولمان زمزم"
            location="المدينة المنورة - المنطقة المركزية"
            stars={5}
          />
          <HotelCard 
            image="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80"
            name="هيلتون مكة"
            location="مكة المكرمة - جبل عمر"
            stars={5}
          />
        </div>
      </div>
    </section>
  );
}

function HotelCard({ image, name, location, stars }: { image: string, name: string, location: string, stars: number }) {
  return (
    <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white border border-slate-100">
      <div className="relative h-64 overflow-hidden">
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-md flex items-center gap-1 shadow-sm">
          <span className="font-bold text-primary">{stars}</span>
          <Star className="w-4 h-4 fill-secondary text-secondary" />
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold font-serif text-primary mb-2 group-hover:text-secondary transition-colors">{name}</h3>
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <MapPin className="w-4 h-4 text-secondary" />
          <span>{location}</span>
        </div>
      </div>
    </div>
  );
}
