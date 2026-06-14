import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import galleryImage1 from "@assets/stock_images/masjid_nabawi_madina_8a937b37.jpg";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

const defaultImages = [
  { id: 1, url: galleryImage1, title: "المسجد النبوي الشريف" },
  { id: 2, url: "https://images.unsplash.com/photo-1564769662533-4f00a87b4056?auto=format&fit=crop&q=80", title: "الحرم المكي" },
  { id: 3, url: "https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&q=80", title: "خدمات النقل" },
  { id: 4, url: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80", title: "الفنادق الراقية" },
  { id: 5, url: "https://images.unsplash.com/photo-1537161192133-67b4a7022d31?auto=format&fit=crop&q=80", title: "مشاعر مقدسة" },
];

export function GallerySection() {
  const { data: galleryData } = useQuery({
    queryKey: ['gallery'],
    queryFn: api.gallery.getAll,
  });

  const images = galleryData && galleryData.length > 0 
    ? galleryData.filter(item => item.type === 'image').map(item => ({ id: item.id, url: item.url, title: item.title }))
    : defaultImages;

  const displayImages = images.length > 0 ? images : defaultImages;

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-2">معرض الصور</h2>
            <p className="text-muted-foreground">لمحات من رحلاتنا وأجواء المشاعر المقدسة</p>
          </div>
        </div>

        <Carousel className="w-full" opts={{ align: "start", loop: true }} dir="rtl">
          <CarouselContent className="-ml-4">
            {displayImages.map((image) => (
              <CarouselItem key={image.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                <div className="p-1">
                  <Card className="border-none shadow-none overflow-hidden rounded-2xl">
                    <CardContent className="p-0 aspect-[4/3] relative group cursor-pointer">
                      <img 
                        src={image.url} 
                        alt={image.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <span className="text-white font-bold font-serif text-xl border-b-2 border-secondary pb-1">
                          {image.title}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="flex justify-center gap-4 mt-8">
            <CarouselPrevious className="static translate-y-0 hover:bg-primary hover:text-white" />
            <CarouselNext className="static translate-y-0 hover:bg-primary hover:text-white" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}
