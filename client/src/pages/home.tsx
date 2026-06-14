import Layout from "@/components/layout";
import heroImage from "@assets/generated_images/panoramic_view_of_the_holy_kaaba_in_mecca_with_golden_lighting..png";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { Bus, Hotel, MapPin, ShieldCheck, Clock, Users, Star, Phone, Mail, Calendar, DollarSign, Settings, Wrench } from "lucide-react";
import { AboutSection } from "@/components/home/about-section";
import { PartnersSection } from "@/components/home/partners-section";
import { GallerySection } from "@/components/home/gallery-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { FleetSection } from "@/components/home/fleet-section";
import { HotelsSection } from "@/components/home/hotels-section";
import { BlogSection } from "@/components/home/blog-section";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

const defaultServices = [
  { id: 1, title: "نقل حديث ومكيف", description: "أسطول من الحافلات الحديثة والمجهزة لضمان راحتكم طوال الرحلة مع سائقين محترفين.", icon: "Bus", order: 1 },
  { id: 2, title: "حجوزات فندقية", description: "تعاقدات مع أفضل الفنادق في مكة المكرمة والمدينة المنورة بالقرب من الحرمين.", icon: "Hotel", order: 2 },
  { id: 3, title: "خدمات VIP", description: "باقات خاصة للمجموعات والعائلات مع خدمات استثنائية تناسب احتياجاتكم.", icon: "Users", order: 3 },
];

const defaultWhyChooseUs = [
  { id: 1, title: "مصداقية وأمان", description: "نلتزم بأعلى معايير الأمان والمصداقية في جميع تعاملاتنا.", icon: "ShieldCheck", order: 1 },
  { id: 2, title: "دقة في المواعيد", description: "نحترم وقتكم ونلتزم بمواعيد الانطلاق والوصول بدقة متناهية.", icon: "Clock", order: 2 },
  { id: 3, title: "تغطية واسعة", description: "رحلات تنطلق من أبها، خميس مشيط، وجازان لتلبية احتياجات الجنوب.", icon: "MapPin", order: 3 },
];

function getIconComponent(iconName: string) {
  const icons: Record<string, React.ReactNode> = {
    Bus: <Bus className="w-12 h-12" />,
    Hotel: <Hotel className="w-12 h-12" />,
    Users: <Users className="w-12 h-12" />,
    Star: <Star className="w-12 h-12" />,
    ShieldCheck: <ShieldCheck className="w-12 h-12" />,
    Clock: <Clock className="w-12 h-12" />,
    MapPin: <MapPin className="w-12 h-12" />,
    Phone: <Phone className="w-12 h-12" />,
    Mail: <Mail className="w-12 h-12" />,
    Calendar: <Calendar className="w-12 h-12" />,
    DollarSign: <DollarSign className="w-12 h-12" />,
    Settings: <Settings className="w-12 h-12" />,
    Wrench: <Wrench className="w-12 h-12" />,
  };
  return icons[iconName] || <Bus className="w-12 h-12" />;
}

function getSmallIconComponent(iconName: string) {
  const icons: Record<string, React.ReactNode> = {
    Bus: <Bus className="w-6 h-6 text-secondary" />,
    Hotel: <Hotel className="w-6 h-6 text-secondary" />,
    Users: <Users className="w-6 h-6 text-secondary" />,
    Star: <Star className="w-6 h-6 text-secondary" />,
    ShieldCheck: <ShieldCheck className="w-6 h-6 text-secondary" />,
    Clock: <Clock className="w-6 h-6 text-secondary" />,
    MapPin: <MapPin className="w-6 h-6 text-secondary" />,
    Phone: <Phone className="w-6 h-6 text-secondary" />,
    Mail: <Mail className="w-6 h-6 text-secondary" />,
    Calendar: <Calendar className="w-6 h-6 text-secondary" />,
    DollarSign: <DollarSign className="w-6 h-6 text-secondary" />,
    Settings: <Settings className="w-6 h-6 text-secondary" />,
    Wrench: <Wrench className="w-6 h-6 text-secondary" />,
  };
  return icons[iconName] || <ShieldCheck className="w-6 h-6 text-secondary" />;
}

export default function Home() {
  const { data: servicesData } = useQuery({
    queryKey: ['services'],
    queryFn: api.services.getAll,
  });

  const { data: whyChooseUsData } = useQuery({
    queryKey: ['why-choose-us'],
    queryFn: api.whyChooseUs.getAll,
  });

  const { data: companyInfo } = useQuery({
    queryKey: ['company-info'],
    queryFn: api.companyInfo.get,
  });

  const services = servicesData && servicesData.length > 0
    ? servicesData.sort((a, b) => a.order - b.order)
    : defaultServices;

  const whyChooseUs = whyChooseUsData && whyChooseUsData.length > 0
    ? whyChooseUsData.sort((a, b) => a.order - b.order)
    : defaultWhyChooseUs;

  const { data: heroData } = useQuery({
    queryKey: ['hero', 'home'],
    queryFn: () => api.heroSections.getActive('home'),
  });

  // Default hero content for fallback
  const defaultHero = {
    title: "مؤسسة قوافل الزائرين",
    subtitle: "رحلتك إلى بيت الله الحرام تبدأ من هنا. خدمة متميزة، راحة تامة، وأسعار منافسة.",
    primaryButtonText: "استعرض الرحلات",
    primaryButtonLink: "/trips",
    secondaryButtonText: "خدماتنا",
    secondaryButtonLink: "#services",
  };

  const hero = heroData || defaultHero;

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[600px] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${hero.backgroundImage || heroImage})` }}
        >
          <div className="absolute inset-0 bg-primary/40 backdrop-blur-[2px]" />
        </div>

        <div className="relative container mx-auto px-4 h-full flex flex-col justify-center items-center text-center text-white z-10">
          <h1 className="text-5xl md:text-7xl font-bold font-serif mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700 text-secondary drop-shadow-lg">
            {hero.title}
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl text-white/90 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            {hero.subtitle}
          </p>
          <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
            {hero.primaryButtonText && (
              <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 text-lg px-8 py-6 rounded-full shadow-xl">
                <Link href={hero.primaryButtonLink || "/trips"}>
                  {hero.primaryButtonText}
                </Link>
              </Button>
            )}
            {hero.secondaryButtonText && (
              <Button asChild size="lg" variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary text-lg px-8 py-6 rounded-full shadow-xl">
                <a href={hero.secondaryButtonLink || "#services"}>
                  {hero.secondaryButtonText}
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* About Section - NEW */}
      <AboutSection />

      {/* Services Section */}
      <section id="services" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-4xl font-bold font-serif text-primary mb-4">خدماتنا المتميزة</h2>
            <div className="h-1 w-24 bg-secondary mx-auto rounded-full" />
            <p className="mt-4 text-muted-foreground text-lg">نقدم باقة متكاملة من الخدمات لضمان راحتكم</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <ServiceCard
                key={service.id}
                icon={getIconComponent(service.icon)}
                title={service.title}
                description={service.description}
                delay={index * 100}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Fleet Section - NEW */}
      <FleetSection />

      {/* Hotels Section - NEW */}
      <HotelsSection />

      {/* Why Choose Us */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative h-[400px] rounded-2xl overflow-hidden shadow-2xl animate-fade-in-up">
              <img
                src={(companyInfo as any)?.whyChooseUsImage || "https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&q=80"}
                alt="Why choose us"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-primary/20" />
            </div>

            <div className="animate-fade-in-up delay-200">
              <h2 className="text-4xl font-bold font-serif text-primary mb-6">لماذا تختار قوافل الزائرين؟</h2>
              <div className="space-y-6">
                {whyChooseUs.map((item) => (
                  <FeatureItem
                    key={item.id}
                    icon={getSmallIconComponent(item.icon)}
                    title={item.title}
                    description={item.description}
                  />
                ))}
              </div>

              <div className="mt-8">
                <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Link href="/trips">
                    احجز رحلتك القادمة
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section - NEW */}
      <GallerySection />

      {/* Blog Section - NEW */}
      <BlogSection />

      {/* Partners Section - NEW */}
      <PartnersSection />

      {/* Testimonials Section - NEW */}
      <TestimonialsSection />

    </Layout>
  );
}

function ServiceCard({ icon, title, description, delay = 0 }: { icon: React.ReactNode, title: string, description: string, delay?: number }) {
  return (
    <Card
      className="border-none shadow-lg hover:shadow-2xl transition-all duration-300 bg-white group hover:-translate-y-2 animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <CardContent className="p-8 text-center flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-secondary transition-colors duration-300 mb-6 shadow-md group-hover:shadow-lg transform group-hover:scale-110">
          {icon}
        </div>
        <h3 className="text-2xl font-bold font-serif text-primary mb-4">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

function FeatureItem({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-muted/30 transition-colors duration-300">
      <div className="mt-1 w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <h4 className="text-xl font-bold text-primary mb-2">{title}</h4>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
