import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PARTNERS } from "@/lib/mock-data";
import { Handshake, Heart, Star, Info, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

type Partner = {
  id: number;
  name: string;
  description: string;
  image: string;
  type: 'success' | 'charity' | 'supporter';
  order: number;
  createdAt: string;
};

export function PartnersSection() {
  const { data: apiPartners, isLoading } = useQuery({
    queryKey: ['partners'],
    queryFn: api.partners.getAll,
  });

  const partners: Partner[] | typeof PARTNERS = apiPartners && apiPartners.length > 0 ? apiPartners : PARTNERS as any;

  const successPartners = partners.filter(p => p.type === 'success');
  const charities = partners.filter(p => p.type === 'charity');
  const supporters = partners.filter(p => p.type === 'supporter');

  if (isLoading) {
    return (
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-4">شركاؤنا في الخير والنجاح</h2>
        <p className="text-muted-foreground mb-12 max-w-2xl mx-auto">نعتز بشراكاتنا الاستراتيجية مع كبرى الجهات والمؤسسات لتقديم أفضل الخدمات</p>
        
        <Tabs defaultValue="partners" className="w-full max-w-5xl mx-auto">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-white shadow-sm h-14">
            <TabsTrigger value="partners" className="data-[state=active]:bg-primary data-[state=active]:text-white h-10 text-lg font-serif" data-testid="tab-success-partners">
              <Handshake className="w-4 h-4 ml-2" />
              شركاء النجاح
            </TabsTrigger>
            <TabsTrigger value="charities" className="data-[state=active]:bg-primary data-[state=active]:text-white h-10 text-lg font-serif" data-testid="tab-charities">
              <Heart className="w-4 h-4 ml-2" />
              الجمعيات الخيرية
            </TabsTrigger>
            <TabsTrigger value="supporters" className="data-[state=active]:bg-primary data-[state=active]:text-white h-10 text-lg font-serif" data-testid="tab-supporters">
              <Star className="w-4 h-4 ml-2" />
              أهل الخير الداعمين
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="partners" className="mt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {successPartners.length > 0 ? (
                successPartners.map((partner, idx) => (
                  <PartnerCard key={partner.id || idx} partner={partner} />
                ))
              ) : (
                <div className="col-span-3 text-center py-10 text-muted-foreground">
                  لا يوجد شركاء نجاح مضافين حالياً
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="charities" className="mt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {charities.length > 0 ? (
                charities.map((partner, idx) => (
                  <PartnerCard key={partner.id || idx} partner={partner} />
                ))
              ) : (
                <div className="col-span-3 text-center py-10 text-muted-foreground">
                  لا يوجد جمعيات خيرية مضافة حالياً
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="supporters" className="mt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {supporters.length > 0 ? (
                supporters.map((partner, idx) => (
                  <PartnerCard key={partner.id || idx} partner={partner} />
                ))
              ) : (
                <div className="col-span-3 text-center py-10 text-muted-foreground">
                  لا يوجد داعمين مضافين حالياً
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function PartnerCard({ partner }: { partner: Partner | typeof PARTNERS[0] }) {
  return (
    <Card className="border-none shadow-md hover:shadow-xl transition-all duration-300 bg-white group overflow-hidden h-full" data-testid={`card-partner-${partner.id}`}>
      <CardContent className="p-6 flex flex-col items-center h-full">
        <div className="w-24 h-24 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-6 p-2 group-hover:border-secondary/50 transition-colors overflow-hidden">
          <img 
            src={partner.image} 
            alt={partner.name} 
            className="w-full h-full object-cover rounded-full"
            data-testid={`img-partner-${partner.id}`}
          />
        </div>
        
        <h3 className="font-bold text-primary text-xl mb-3 text-center line-clamp-1" data-testid={`text-partner-name-${partner.id}`}>{partner.name}</h3>
        
        <p className="text-muted-foreground text-sm text-center mb-6 line-clamp-3 leading-relaxed flex-grow" data-testid={`text-partner-description-${partner.id}`}>
          {partner.description}
        </p>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="mt-auto w-full gap-2 hover:bg-primary hover:text-white border-primary/20" data-testid={`button-partner-details-${partner.id}`}>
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
