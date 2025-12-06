import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PARTNERS } from "@/lib/mock-data";
import { Handshake, Heart, Star } from "lucide-react";

export function PartnersSection() {
  const successPartners = PARTNERS.filter(p => p.type === 'success');
  const charities = PARTNERS.filter(p => p.type === 'charity');
  const supporters = PARTNERS.filter(p => p.type === 'supporter');

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-4">شركاؤنا في الخير والنجاح</h2>
        <p className="text-muted-foreground mb-12 max-w-2xl mx-auto">نعتز بشراكاتنا الاستراتيجية مع كبرى الجهات والمؤسسات لتقديم أفضل الخدمات</p>
        
        <Tabs defaultValue="partners" className="w-full max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-white shadow-sm h-14">
            <TabsTrigger value="partners" className="data-[state=active]:bg-primary data-[state=active]:text-white h-10 text-lg font-serif">
              <Handshake className="w-4 h-4 ml-2" />
              شركاء النجاح
            </TabsTrigger>
            <TabsTrigger value="charities" className="data-[state=active]:bg-primary data-[state=active]:text-white h-10 text-lg font-serif">
              <Heart className="w-4 h-4 ml-2" />
              الجمعيات الخيرية
            </TabsTrigger>
            <TabsTrigger value="supporters" className="data-[state=active]:bg-primary data-[state=active]:text-white h-10 text-lg font-serif">
              <Star className="w-4 h-4 ml-2" />
              أهل الخير الداعمين
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="partners" className="mt-0">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {successPartners.map((partner, idx) => (
                <PartnerCard key={idx} name={partner.name} icon={<Handshake className="w-8 h-8" />} />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="charities" className="mt-0">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {charities.map((partner, idx) => (
                <PartnerCard key={idx} name={partner.name} icon={<Heart className="w-8 h-8" />} />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="supporters" className="mt-0">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {supporters.map((partner, idx) => (
                <PartnerCard key={idx} name={partner.name} icon={<Star className="w-8 h-8" />} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function PartnerCard({ name, icon }: { name: string, icon: React.ReactNode }) {
  return (
    <Card className="border-none shadow-sm hover:shadow-md transition-shadow bg-white group cursor-default">
      <CardContent className="flex flex-col items-center justify-center p-8 h-40">
        <div className="text-muted-foreground group-hover:text-secondary transition-colors mb-4 opacity-50 group-hover:opacity-100">
          {icon}
        </div>
        <h3 className="font-bold text-primary text-lg">{name}</h3>
      </CardContent>
    </Card>
  );
}
