import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PARTNERS } from "@/lib/mock-data";
import { Handshake, Heart, Star, Info, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

type Partner = {
  id?: number;
  name: string;
  description: string;
  image: string;
  type: string;
  order?: number;
  createdAt?: string;
};

export function PartnersSection() {
  const { data: apiPartners, isLoading } = useQuery({
    queryKey: ['partners'],
    queryFn: api.partners.getAll,
  });

  const { data: companyInfo } = useQuery({
    queryKey: ['company-info'],
    queryFn: api.companyInfo.get,
  });

  const info = companyInfo as any;
  const title = info?.partnersTitle || "شركاؤنا في الخير والنجاح";
  const description = info?.partnersDescription || "نعتز بشراكاتنا الاستراتيجية مع كبرى الجهات والمؤسسات لتقديم أفضل الخدمات";
  const tab1Name = info?.partnersTab1Name || "شركاء النجاح";
  const tab2Name = info?.partnersTab2Name || "الجمعيات الخيرية";
  const tab3Name = info?.partnersTab3Name || "أهل الخير الداعمين";

  const partners: Partner[] = (apiPartners && apiPartners.length > 0 ? apiPartners : PARTNERS) as any;

  const successPartners = partners.filter(p => p.type === 'success');
  const charities = partners.filter(p => p.type === 'charity');
  const supporters = partners.filter(p => p.type === 'supporter');

  if (isLoading) {
    return (
      <section className="py-20 bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <div className="container mx-auto px-4 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gradient-to-br from-purple-50 via-white to-blue-50 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-64 h-64 bg-purple-300 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-blue-300 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 text-center relative z-10">
        {/* Header Section */}
        <div className="mb-8 animate-fadeIn">
          <h2 className="text-4xl md:text-5xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600 mb-4 leading-relaxed py-2">
            {title}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-secondary to-primary mx-auto mb-6" />
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>
        </div>

        <Tabs defaultValue="partners" className="w-full max-w-6xl mx-auto">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-white/80 backdrop-blur shadow-lg h-16 p-2 rounded-2xl border border-purple-100">
            <TabsTrigger
              value="partners"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-purple-600 data-[state=active]:text-white rounded-xl h-12 text-base font-semibold transition-all duration-300"
              data-testid="tab-success-partners"
            >
              <Handshake className="w-5 h-5 ml-2" />
              {tab1Name}
            </TabsTrigger>
            <TabsTrigger
              value="charities"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white rounded-xl h-12 text-base font-semibold transition-all duration-300"
              data-testid="tab-charities"
            >
              <Heart className="w-5 h-5 ml-2" />
              {tab2Name}
            </TabsTrigger>
            <TabsTrigger
              value="supporters"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-xl h-12 text-base font-semibold transition-all duration-300"
              data-testid="tab-supporters"
            >
              <Star className="w-5 h-5 ml-2" />
              {tab3Name}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="partners" className="mt-0 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {successPartners.length > 0 ? (
                successPartners.map((partner, idx) => (
                  <PartnerCard key={partner.id || idx} partner={partner} color="purple" />
                ))
              ) : (
                <div className="col-span-3 text-center py-16 text-muted-foreground">
                  <Handshake className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>لا يوجد شركاء نجاح مضافين حالياً</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="charities" className="mt-0 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {charities.length > 0 ? (
                charities.map((partner, idx) => (
                  <PartnerCard key={partner.id || idx} partner={partner} color="blue" />
                ))
              ) : (
                <div className="col-span-3 text-center py-16 text-muted-foreground">
                  <Heart className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>لا يوجد جمعيات خيرية مضافة حالياً</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="supporters" className="mt-0 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {supporters.length > 0 ? (
                supporters.map((partner, idx) => (
                  <PartnerCard key={partner.id || idx} partner={partner} color="amber" />
                ))
              ) : (
                <div className="col-span-3 text-center py-16 text-muted-foreground">
                  <Star className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>لا يوجد داعمين مضافين حالياً</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function PartnerCard({ partner, color }: { partner: Partner, color: 'purple' | 'blue' | 'amber' }) {
  const borderColors = {
    purple: 'border-purple-200 hover:border-purple-400',
    blue: 'border-blue-200 hover:border-blue-400',
    amber: 'border-amber-200 hover:border-amber-400'
  };

  const gradientColors = {
    purple: 'from-purple-50 to-white',
    blue: 'from-blue-50 to-white',
    amber: 'from-amber-50 to-white'
  };

  return (
    <Card className={`border-2 ${borderColors[color]} shadow-lg hover:shadow-2xl transition-all duration-500 bg-gradient-to-b ${gradientColors[color]} group overflow-hidden h-full transform hover:-translate-y-2`} data-testid={`card-partner-${partner.id}`}>
      <CardContent className="p-8 flex flex-col items-center h-full">
        <div className="relative mb-6">
          <div className={`w-32 h-32 rounded-full bg-white shadow-xl flex items-center justify-center p-3 border-4 ${borderColors[color]} group-hover:scale-110 transition-transform duration-500 overflow-hidden`}>
            <img
              src={partner.image}
              alt={partner.name}
              className="w-full h-full object-cover rounded-full"
              data-testid={`img-partner-${partner.id}`}
            />
          </div>
          <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-gradient-to-br from-secondary to-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
            <Handshake className="w-5 h-5 text-white" />
          </div>
        </div>

        <h3 className="font-bold text-primary text-2xl mb-4 text-center line-clamp-2 leading-relaxed py-1" data-testid={`text-partner-name-${partner.id}`}>
          {partner.name}
        </h3>

        <p className="text-muted-foreground text-sm text-center mb-6 line-clamp-3 leading-relaxed flex-grow" data-testid={`text-partner-description-${partner.id}`}>
          {partner.description}
        </p>

        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="lg"
              className={`mt-auto w-full gap-2 hover:bg-gradient-to-r hover:from-primary hover:to-purple-600 hover:text-white hover:border-transparent ${borderColors[color]} font-semibold transition-all duration-300`}
              data-testid={`button-partner-details-${partner.id}`}
            >
              <Info className="w-5 h-5" />
              تفاصيل أكثر
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-right font-serif text-3xl text-primary mb-4 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-purple-200 shadow-lg">
                  <img src={partner.image} alt={partner.name} className="w-full h-full object-cover" />
                </div>
                {partner.name}
              </DialogTitle>
              <DialogDescription className="text-right text-base leading-relaxed pt-4 text-gray-700">
                {partner.description}
              </DialogDescription>
            </DialogHeader>

            <div className="mt-6 bg-gradient-to-br from-purple-50 to-blue-50 p-6 rounded-xl border border-purple-100">
              <h4 className="font-bold text-lg mb-3 text-primary flex items-center gap-2">
                <Star className="w-5 h-5 text-secondary" />
                معلومات الشراكة:
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed">
                شراكة استراتيجية تهدف لتعزيز جودة الخدمات المقدمة لضيوف الرحمن، والتعاون المستمر في {partner.type === 'charity' ? 'المشاريع الخيرية والمجتمعية' : partner.type === 'success' ? 'تطوير الأعمال والخدمات اللوجستية' : 'دعم المبادرات والبرامج النوعية'}.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
