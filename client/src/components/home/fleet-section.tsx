import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FLEET_DATA } from "@/lib/mock-data";
import { Wifi, MonitorPlay, Armchair, Coffee, Bus, Crown, CheckCircle2, PlayCircle } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export function FleetSection() {
  const companyBuses = FLEET_DATA.filter(item => item.type === 'company');
  const privateBuses = FLEET_DATA.filter(item => item.type === 'private');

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
            {companyBuses.map((bus) => (
              <FleetCard key={bus.id} bus={bus} />
            ))}
          </TabsContent>

          <TabsContent value="private" className="space-y-8">
            {privateBuses.map((bus) => (
              <FleetCard key={bus.id} bus={bus} />
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function FleetCard({ bus }: { bus: typeof FLEET_DATA[0] }) {
  return (
    <Card className="overflow-hidden border-none shadow-lg bg-white group hover:shadow-xl transition-shadow duration-300">
      <div className="flex flex-col lg:flex-row">
        <div className="lg:w-2/5 relative h-64 lg:h-auto">
          <img 
            src={bus.image} 
            alt={bus.name} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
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
