import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PARTNERS } from "@/lib/mock-data";
import { Handshake, Heart, Star, Info } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function PartnersSection() {
  const successPartners = PARTNERS.filter(p => p.type === 'success');
  const charities = PARTNERS.filter(p => p.type === 'charity');
  const supporters = PARTNERS.filter(p => p.type === 'supporter');

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-4">شركاؤنا في الخير والنجاح</h2>
        <p className="text-muted-foreground mb-12 max-w-2xl mx-auto">نعتز بشراكاتنا الاستراتيجية مع كبرى الجهات والمؤسسات لتقديم أفضل الخدمات</p>
        
        <Tabs defaultValue="partners" className="w-full max-w-5xl mx-auto">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {successPartners.map((partner, idx) => (
                <PartnerCard key={idx} partner={partner} />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="charities" className="mt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {charities.map((partner, idx) => (
                <PartnerCard key={idx} partner={partner} />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="supporters" className="mt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {supporters.map((partner, idx) => (
                <PartnerCard key={idx} partner={partner} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function PartnerCard({ partner }: { partner: typeof PARTNERS[0] }) {
  return (
    <Card className="border-none shadow-md hover:shadow-xl transition-all duration-300 bg-white group overflow-hidden h-full">
      <CardContent className="p-6 flex flex-col items-center h-full">
        <div className="w-24 h-24 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-6 p-2 group-hover:border-secondary/50 transition-colors overflow-hidden">
          <img 
            src={partner.image} 
            alt={partner.name} 
            className="w-full h-full object-cover rounded-full"
          />
        </div>
        
        <h3 className="font-bold text-primary text-xl mb-3 text-center line-clamp-1">{partner.name}</h3>
        
        <p className="text-muted-foreground text-sm text-center mb-6 line-clamp-3 leading-relaxed flex-grow">
          {partner.description}
        </p>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="mt-auto w-full gap-2 hover:bg-primary hover:text-white border-primary/20">
              <Info className="w-4 h-4" />
              تفاصيل أكثر
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-right font-serif text-2xl text-primary mb-2 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden border">
                   <img src={partner.image} alt={partner.name} className="w-full h-full object-cover" />
                </div>
                {partner.name}
              </DialogTitle>
              <DialogDescription className="text-right text-base leading-relaxed pt-4">
                {partner.description}
              </DialogDescription>
            </DialogHeader>
            
            <div className="mt-4 bg-muted/30 p-4 rounded-lg">
              <h4 className="font-bold text-sm mb-2 text-primary">معلومات الشراكة:</h4>
              <p className="text-sm text-muted-foreground">
                شراكة استراتيجية تهدف لتعزيز جودة الخدمات المقدمة لضيوف الرحمن، والتعاون المستمر في {partner.type === 'charity' ? 'المشاريع الخيرية والمجتمعية' : partner.type === 'success' ? 'تطوير الأعمال والخدمات اللوجستية' : 'دعم المبادرات والبرامج النوعية'}.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
