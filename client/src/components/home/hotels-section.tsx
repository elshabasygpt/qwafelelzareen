import { useState } from "react";
import { Star, MapPin, X, Info, Image as ImageIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function HotelsSection() {
  const { data: hotelsData } = useQuery({
    queryKey: ['hotels'],
    queryFn: api.hotels.getAll,
  });

  const hotels = hotelsData && hotelsData.length > 0 ? hotelsData : [];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-4">فنادقنا المختارة</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">ننتقي لكم أفضل الفنادق في مكة المكرمة والمدينة المنورة، بمواقع استراتيجية وخدمات راقية</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {hotels.map((hotel) => (
            <HotelCard
              key={hotel.id}
              hotel={hotel}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function HotelCard({ hotel }: { hotel: any }) {
  const [activeImage, setActiveImage] = useState(hotel.images?.[0]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white border border-slate-100 cursor-pointer">
          <div className="relative h-64 overflow-hidden">
            {hotel.images?.[0] ? (
              <img
                src={hotel.images[0]}
                alt={hotel.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full bg-slate-200 flex items-center justify-center">
                <ImageIcon className="w-12 h-12 text-slate-400" />
              </div>
            )}
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-md flex items-center gap-1 shadow-sm">
              <span className="font-bold text-primary">{hotel.stars}</span>
              <Star className="w-4 h-4 fill-secondary text-secondary" />
            </div>
            {/* Hover overlay hint */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-white font-bold border-2 border-white px-4 py-2 rounded-full">عرض التفاصيل</span>
            </div>
          </div>
          <div className="p-6">
            <h3 className="text-xl font-bold font-serif text-primary mb-2 group-hover:text-secondary transition-colors">{hotel.name}</h3>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <MapPin className="w-4 h-4 text-secondary" />
              <span>{hotel.city}{hotel.distanceToHaram ? ` - ${hotel.distanceToHaram}` : ''}</span>
            </div>
          </div>
        </div>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[900px] w-[95vw] p-0 overflow-hidden bg-slate-50 border-none max-h-[85vh] flex flex-col">
        <div className="grid grid-cols-1 lg:grid-cols-2 h-full overflow-y-auto lg:overflow-hidden">
          {/* Image Gallery Side */}
          <div className="bg-black relative h-[250px] lg:h-auto flex flex-col shrink-0">
            <div className="flex-1 relative overflow-hidden">
              <img
                src={activeImage || hotel.images?.[0]}
                alt={hotel.name}
                className="w-full h-full object-cover absolute inset-0 transition-opacity duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 right-4 text-white z-10">
                <h2 className="text-2xl md:text-3xl font-bold font-serif mb-1">{hotel.name}</h2>
                <div className="flex items-center gap-2 text-white/80">
                  <MapPin className="w-4 h-4" />
                  {hotel.city === 'Makkah' ? 'مكة المكرمة' : hotel.city === 'Madinah' ? 'المدينة المنورة' : hotel.city}
                </div>
              </div>
            </div>

            {/* Thumbnails */}
            <div className="h-24 bg-black/90 p-2 flex gap-2 overflow-x-auto">
              {hotel.images?.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`relative flex-shrink-0 w-24 h-full rounded-md overflow-hidden border-2 transition-all ${activeImage === img ? 'border-secondary opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}`}
                >
                  <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Details Side */}
          <div className="p-6 lg:p-8 lg:overflow-y-auto bg-white">
            <div className="flex justify-between items-start mb-6">
              <div>
                <DialogTitle className="text-2xl font-bold text-primary font-serif mb-2">تفاصيل الفندق والمرافق</DialogTitle>
                <DialogDescription className="text-muted-foreground">تعرف على كافة مميزات إقامتك في {hotel.name}</DialogDescription>
              </div>
              <DialogClose asChild>
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </Button>
              </DialogClose>
            </div>

            <div className="space-y-8">
              <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border border-primary/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">البعد عن الحرم</p>
                    <p className="font-bold text-primary text-lg">{hotel.distanceToHaram}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-white px-3 py-1 rounded-full shadow-sm">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-bold">{hotel.stars} نجوم</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                  <Info className="w-5 h-5 text-secondary" />
                  نبذة عن الفندق
                </h4>
                <p className="text-slate-600 leading-relaxed text-lg">
                  {hotel.description}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-secondary" />
                  مميزات الفندق
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {hotel.features?.map((feature: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-secondary" />
                      <span className="text-slate-700 font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t flex flex-col gap-3">
                {hotel.locationUrl && (
                  <Button
                    className="w-full text-lg h-12 font-bold shadow-lg shadow-primary/20 gap-2"
                    onClick={() => window.open(hotel.locationUrl, '_blank')}
                  >
                    <MapPin className="w-5 h-5" />
                    عرض الموقع على الخريطة
                  </Button>
                )}
                <Button variant="outline" className="w-full text-lg h-12 font-bold" onClick={() => window.location.href = '/contact'}>
                  تواصل معنا للحجز
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
