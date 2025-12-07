import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wifi, MonitorPlay, Armchair, Coffee, Bus, Crown, CheckCircle2, PlayCircle, Loader2, ChevronRight, ChevronLeft } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

type FleetItem = {
  id: number;
  name: string;
  type: 'company' | 'private';
  description: string;
  features: string[];
  images: string[];
  videoUrl: string | null;
  createdAt: string;
};

export function FleetSection() {
  const { data: fleetItems, isLoading } = useQuery({
    queryKey: ['fleet'],
    queryFn: api.fleet.getAll,
  });

  const companyBuses = fleetItems?.filter((item: FleetItem) => item.type === 'company') || [];
  const privateBuses = fleetItems?.filter((item: FleetItem) => item.type === 'private') || [];

  if (isLoading) {
    return (
      <section className="py-20 bg-slate-50 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-4">أسطولنا الحديث والمجهز</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              نقدم خيارات متنوعة من الحافلات التي تلبي كافة احتياجاتكم، من حافلات الشركات الكبرى إلى الخيارات الخاصة الفاخرة.
            </p>
          </div>
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="mr-3 text-lg">جاري تحميل الأسطول...</span>
          </div>
        </div>
      </section>
    );
  }

  if (!fleetItems || fleetItems.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-slate-50 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-4">أسطولنا الحديث والمجهز</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            نقدم خيارات متنوعة من الحافلات التي تلبي كافة احتياجاتكم، من حافلات الشركات الكبرى إلى الخيارات الخاصة الفاخرة.
          </p>
        </div>

        <Tabs defaultValue="company" className="w-full">
          <div className="flex justify-center mb-8">
            <TabsList className="grid w-full max-w-md grid-cols-2 h-14 bg-white shadow-sm">
              <TabsTrigger value="company" className="data-[state=active]:bg-primary data-[state=active]:text-white h-10 text-lg font-serif">
                <Bus className="w-5 h-5 ml-2" />
                شركات الباصات
              </TabsTrigger>
              <TabsTrigger value="private" className="data-[state=active]:bg-primary data-[state=active]:text-white h-10 text-lg font-serif">
                <Crown className="w-5 h-5 ml-2" />
                باصات خاصة VIP
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="company" className="space-y-8">
            {companyBuses.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Bus className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>لا توجد حافلات شركات حالياً</p>
              </div>
            ) : (
              companyBuses.map((bus: FleetItem) => (
                <FleetCard key={bus.id} bus={bus} />
              ))
            )}
          </TabsContent>

          <TabsContent value="private" className="space-y-8">
            {privateBuses.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Crown className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>لا توجد حافلات خاصة VIP حالياً</p>
              </div>
            ) : (
              privateBuses.map((bus: FleetItem) => (
                <FleetCard key={bus.id} bus={bus} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function FleetCard({ bus }: { bus: FleetItem }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = bus.images && bus.images.length > 0 ? bus.images : ['/placeholder-bus.jpg'];
  
  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };
  
  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <Card className="overflow-hidden border-none shadow-lg bg-white group hover:shadow-xl transition-shadow duration-300" data-testid={`card-fleet-${bus.id}`}>
      <div className="flex flex-col lg:flex-row">
        <div className="lg:w-2/5 relative h-64 lg:h-auto">
          <img 
            src={images[currentImageIndex]} 
            alt={bus.name} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {images.length > 1 && (
            <>
              <button
                onClick={nextImage}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
                data-testid={`button-fleet-next-${bus.id}`}
              >
                <ChevronRight className="w-5 h-5 text-primary" />
              </button>
              <button
                onClick={prevImage}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
                data-testid={`button-fleet-prev-${bus.id}`}
              >
                <ChevronLeft className="w-5 h-5 text-primary" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`w-2 h-2 rounded-full transition-all ${idx === currentImageIndex ? 'bg-white w-4' : 'bg-white/60 hover:bg-white/80'}`}
                    data-testid={`button-fleet-dot-${bus.id}-${idx}`}
                  />
                ))}
              </div>
            </>
          )}
          {bus.videoUrl && (
            <Dialog>
              <DialogTrigger asChild>
                <button className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:scale-110 transition-transform">
                    <PlayCircle className="w-10 h-10 text-white" />
                  </div>
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[800px] p-0 bg-black border-none overflow-hidden">
                <DialogTitle className="sr-only">فيديو: {bus.name}</DialogTitle>
                <DialogDescription className="sr-only">فيديو تعريفي عن {bus.name} ومميزات الأسطول</DialogDescription>
                <div className="aspect-video w-full">
                  <iframe 
                    width="100%" 
                    height="100%" 
                    src={bus.videoUrl} 
                    title={bus.name} 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                    className="border-none"
                  />
                </div>
              </DialogContent>
            </Dialog>
          )}
          <div className="absolute top-4 right-4">
            <Badge className="bg-secondary text-secondary-foreground font-bold hover:bg-secondary">
              {bus.type === 'company' ? 'نقل جماعي' : 'خاص VIP'}
            </Badge>
          </div>
        </div>
        
        <CardContent className="flex-1 p-6 lg:p-8">
          <div className="flex flex-col h-full justify-between">
            <div>
              <h3 className="text-2xl font-bold font-serif text-primary mb-3">{bus.name}</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {bus.description}
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {bus.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-secondary flex-shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
              <div className="flex gap-4 text-muted-foreground">
                <div className="flex items-center gap-1" title="مقاعد مريحة">
                  <Armchair className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-1" title="واي فاي">
                  <Wifi className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-1" title="شاشات ترفيه">
                  <MonitorPlay className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-1" title="ضيافة">
                  <Coffee className="w-5 h-5" />
                </div>
              </div>
              <div className="mr-auto">
                {bus.videoUrl && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="gap-2 border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground">
                        <PlayCircle className="w-4 h-4" />
                        شاهد الفيديو
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[800px] p-0 bg-black border-none overflow-hidden">
                      <DialogTitle className="sr-only">فيديو: {bus.name}</DialogTitle>
                      <DialogDescription className="sr-only">فيديو تعريفي عن {bus.name} ومميزات الأسطول</DialogDescription>
                      <div className="aspect-video w-full">
                        <iframe 
                          width="100%" 
                          height="100%" 
                          src={bus.videoUrl} 
                          title={bus.name} 
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                          allowFullScreen
                          className="border-none"
                        />
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  );
}
