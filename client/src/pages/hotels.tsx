import { useState } from "react";
import Layout from "@/components/layout";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { MapPin, Star, Wifi, Coffee, Utensils, Bed, X, Info, Image as ImageIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Hotels() {
  const { data: hotels, isLoading } = useQuery({
    queryKey: ['hotels'],
    queryFn: api.hotels.getAll,
  });

  const makkahHotels = hotels?.filter(h => h.city === 'Makkah' || h.city === 'مكة المكرمة') || [];
  const madinahHotels = hotels?.filter(h => h.city === 'Madinah' || h.city === 'المدينة المنورة') || [];

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative h-[40vh] bg-primary flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1565552629477-e254f3a56752?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-30"></div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-4xl md:text-6xl font-bold font-serif mb-4">فنادقنا المتميزة</h1>
          <p className="text-xl md:text-2xl font-light opacity-90 max-w-2xl mx-auto">
            اخترنا لكم أرقى الفنادق بجوار الحرمين الشريفين لضمان راحتكم وروحانية رحلتكم
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <Tabs defaultValue="makkah" className="w-full">
          <div className="flex justify-center mb-12">
            <TabsList className="grid w-full max-w-md grid-cols-2 h-16 bg-white shadow-md rounded-full p-2">
              <TabsTrigger value="makkah" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-white h-full text-xl font-serif">
                فنادق مكة المكرمة
              </TabsTrigger>
              <TabsTrigger value="madinah" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-white h-full text-xl font-serif">
                فنادق المدينة المنورة
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="makkah" className="space-y-8 animate-fade-in-up">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {makkahHotels.map((hotel, index) => (
                <div key={hotel.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <HotelCard hotel={hotel} />
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="madinah" className="space-y-8 animate-fade-in-up">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {madinahHotels.map((hotel, index) => (
                <div key={hotel.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <HotelCard hotel={hotel} />
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}


function HotelCard({ hotel }: { hotel: any }) {
  const [activeImage, setActiveImage] = useState(hotel.images?.[0]);

  return (
    <Card className="overflow-hidden border-none shadow-lg hover:shadow-xl transition-all duration-300 group bg-white h-full flex flex-col">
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
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <span className="font-bold text-sm">{hotel.stars} نجوم</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12">
          <div className="flex items-center text-white gap-2">
            <MapPin className="w-4 h-4 text-secondary" />
            <span className="text-sm font-medium">يبعد {hotel.distanceToHaram} عن الحرم</span>
          </div>
        </div>
      </div>

      <CardContent className="p-6 flex-1 flex flex-col">
        <h3 className="text-2xl font-bold font-serif text-primary mb-2">{hotel.name}</h3>
        <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-grow">
          {hotel.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          {hotel.features?.slice(0, 3).map((feature: string, idx: number) => (
            <Badge key={idx} variant="secondary" className="bg-slate-100 text-slate-700 hover:bg-slate-200">
              {feature}
            </Badge>
          ))}
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="w-full gap-2 group-hover:bg-primary group-hover:text-white transition-colors">
              <Info className="w-4 h-4" />
              تفاصيل الفندق
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[900px] p-0 overflow-hidden bg-slate-50 border-none h-[90vh] sm:h-auto flex flex-col">
            <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
              {/* Image Gallery Side */}
              <div className="bg-black relative h-[300px] lg:h-auto flex flex-col">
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
              <div className="p-6 lg:p-8 overflow-y-auto bg-white">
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
      </CardContent>
    </Card>
  );
}
