import { useState } from "react";
import Layout from "@/components/layout";
import { FLEET_DATA } from "@/lib/mock-data";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Bus, Crown, CheckCircle2, Wifi, MonitorPlay, Armchair, Coffee, PlayCircle, Info, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Fleet() {
  const companyBuses = FLEET_DATA.filter(item => item.type === 'company');
  const privateBuses = FLEET_DATA.filter(item => item.type === 'private');

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative h-[40vh] bg-primary flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('@assets/stock_images/modern_luxury_coach__6d901f40.jpg')] bg-cover bg-center opacity-30"></div>
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-4xl md:text-6xl font-bold font-serif mb-4">أسطولنا الحديث</h1>
          <p className="text-xl md:text-2xl font-light opacity-90 max-w-2xl mx-auto">
            نقدم لكم خيارات متنوعة من الحافلات الفاخرة لتلبية كافة احتياجاتكم
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <Tabs defaultValue="all" className="w-full">
          <div className="flex justify-center mb-12">
            <TabsList className="grid w-full max-w-2xl grid-cols-3 h-16 bg-white shadow-md rounded-full p-2">
              <TabsTrigger value="all" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-white h-full text-lg font-serif">
                عرض الكل
              </TabsTrigger>
              <TabsTrigger value="company" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-white h-full text-lg font-serif">
                <Bus className="w-5 h-5 ml-2" />
                نقل جماعي
              </TabsTrigger>
              <TabsTrigger value="private" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-white h-full text-lg font-serif">
                <Crown className="w-5 h-5 ml-2" />
                خاص VIP
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="all" className="space-y-8 animate-fade-in-up">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {FLEET_DATA.map((bus, index) => (
                <div key={bus.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <FleetCard bus={bus} />
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="company" className="space-y-8 animate-fade-in-up">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {companyBuses.map((bus, index) => (
                <div key={bus.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <FleetCard bus={bus} />
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="private" className="space-y-8 animate-fade-in-up">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {privateBuses.map((bus, index) => (
                <div key={bus.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <FleetCard bus={bus} />
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

function FleetCard({ bus }: { bus: typeof FLEET_DATA[0] }) {
  return (
    <Card className="overflow-hidden border-none shadow-lg hover:shadow-xl transition-all duration-300 group bg-white h-full flex flex-col">
      <div className="relative h-64 overflow-hidden">
        <img
          src={bus.image}
          alt={bus.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute top-4 right-4">
          <Badge className="bg-secondary text-secondary-foreground font-bold hover:bg-secondary">
            {bus.type === 'company' ? 'نقل جماعي' : 'خاص VIP'}
          </Badge>
        </div>
      </div>

      <CardContent className="p-6 flex-1 flex flex-col">
        <h3 className="text-2xl font-bold font-serif text-primary mb-2">{bus.name}</h3>
        <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-grow">
          {bus.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          {bus.features.slice(0, 3).map((feature, idx) => (
            <Badge key={idx} variant="outline" className="border-slate-200 text-slate-600">
              {feature}
            </Badge>
          ))}
          {bus.features.length > 3 && (
            <Badge variant="outline" className="border-slate-200 text-slate-600">
              +{bus.features.length - 3}
            </Badge>
          )}
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="w-full gap-2 group-hover:bg-primary group-hover:text-white transition-colors">
              <Info className="w-4 h-4" />
              تفاصيل الباص
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[900px] p-0 overflow-hidden bg-slate-50 border-none h-[90vh] sm:h-auto flex flex-col">
            <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
              {/* Media Side */}
              <div className="bg-black relative h-[300px] lg:h-auto flex flex-col justify-center">
                {bus.videoUrl ? (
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
                ) : (
                  <img
                    src={bus.image}
                    alt={bus.name}
                    className="w-full h-full object-cover"
                  />
                )}

                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6 pt-12">
                  <h2 className="text-2xl font-bold font-serif text-white mb-2">{bus.name}</h2>
                  <Badge className="bg-secondary text-secondary-foreground border-none">
                    {bus.type === 'company' ? 'تابع للشركة' : 'خاص VIP'}
                  </Badge>
                </div>
              </div>

              {/* Details Side */}
              <div className="p-6 lg:p-8 overflow-y-auto bg-white">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <DialogTitle className="text-2xl font-bold text-primary font-serif mb-2">المواصفات والإمكانيات</DialogTitle>
                    <DialogDescription className="text-muted-foreground">تفاصيل كاملة عن {bus.name} والخدمات المتوفرة</DialogDescription>
                  </div>
                  <DialogClose asChild>
                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100">
                      <X className="w-5 h-5" />
                    </Button>
                  </DialogClose>
                </div>

                <div className="space-y-8">
                  <div>
                    <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                      <Info className="w-5 h-5 text-secondary" />
                      وصف الحافلة
                    </h4>
                    <p className="text-slate-600 leading-relaxed text-lg">
                      {bus.description}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-secondary" />
                      المميزات والإمكانيات
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {bus.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-100">
                          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="text-slate-700 font-medium">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
                    <h4 className="font-bold text-primary mb-3">خدمات إضافية على المتن:</h4>
                    <div className="flex flex-wrap gap-4 text-muted-foreground">
                      <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-full shadow-sm">
                        <Armchair className="w-4 h-4 text-secondary" />
                        <span className="text-sm">مقاعد مريحة</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-full shadow-sm">
                        <Wifi className="w-4 h-4 text-secondary" />
                        <span className="text-sm">واي فاي</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-full shadow-sm">
                        <MonitorPlay className="w-4 h-4 text-secondary" />
                        <span className="text-sm">شاشات</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-full shadow-sm">
                        <Coffee className="w-4 h-4 text-secondary" />
                        <span className="text-sm">ضيافة</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t flex gap-4">
                    <Button className="flex-1 text-lg h-12 font-bold">
                      حجز هذه الحافلة
                    </Button>
                    {bus.videoUrl && (
                      <Button variant="outline" className="h-12 w-12 p-0 rounded-full border-2 border-secondary text-secondary hover:bg-secondary hover:text-white">
                        <PlayCircle className="w-6 h-6" />
                      </Button>
                    )}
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
