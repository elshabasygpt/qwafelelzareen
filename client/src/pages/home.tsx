import Layout from "@/components/layout";
import heroImage from "@assets/generated_images/panoramic_view_of_the_holy_kaaba_in_mecca_with_golden_lighting..png";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { Bus, Hotel, MapPin, ShieldCheck, Clock, Users } from "lucide-react";
import { AboutSection } from "@/components/home/about-section";
import { PartnersSection } from "@/components/home/partners-section";
import { GallerySection } from "@/components/home/gallery-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { FleetSection } from "@/components/home/fleet-section";
import { HotelsSection } from "@/components/home/hotels-section";

export default function Home() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[600px] w-full overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-primary/40 backdrop-blur-[2px]" />
        </div>
        
        <div className="relative container mx-auto px-4 h-full flex flex-col justify-center items-center text-center text-white z-10">
          <h1 className="text-5xl md:text-7xl font-bold font-serif mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700 text-secondary drop-shadow-lg">
            مؤسسة قوافل الزائرين
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl text-white/90 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            رحلتك إلى بيت الله الحرام تبدأ من هنا. خدمة متميزة، راحة تامة، وأسعار منافسة.
          </p>
          <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
            <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 text-lg px-8 py-6 rounded-full shadow-xl">
              <Link href="/trips">
                استعرض الرحلات
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary text-lg px-8 py-6 rounded-full shadow-xl">
              <a href="#services">
                خدماتنا
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* About Section - NEW */}
      <AboutSection />

      {/* Services Section */}
      <section id="services" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold font-serif text-primary mb-4">خدماتنا المتميزة</h2>
            <div className="h-1 w-24 bg-secondary mx-auto rounded-full" />
            <p className="mt-4 text-muted-foreground text-lg">نقدم باقة متكاملة من الخدمات لضمان راحتكم</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <ServiceCard 
              icon={<Bus className="w-12 h-12" />}
              title="نقل حديث ومكيف"
              description="أسطول من الحافلات الحديثة والمجهزة لضمان راحتكم طوال الرحلة مع سائقين محترفين."
            />
            <ServiceCard 
              icon={<Hotel className="w-12 h-12" />}
              title="حجوزات فندقية"
              description="تعاقدات مع أفضل الفنادق في مكة المكرمة والمدينة المنورة بالقرب من الحرمين."
            />
            <ServiceCard 
              icon={<Users className="w-12 h-12" />}
              title="خدمات VIP"
              description="باقات خاصة للمجموعات والعائلات مع خدمات استثنائية تناسب احتياجاتكم."
            />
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
            <div className="relative h-[400px] rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&q=80" 
                alt="Why choose us" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-primary/20" />
            </div>
            
            <div>
              <h2 className="text-4xl font-bold font-serif text-primary mb-6">لماذا تختار قوافل الزائرين؟</h2>
              <div className="space-y-6">
                <FeatureItem 
                  icon={<ShieldCheck className="w-6 h-6 text-secondary" />}
                  title="مصداقية وأمان"
                  description="نلتزم بأعلى معايير الأمان والمصداقية في جميع تعاملاتنا."
                />
                <FeatureItem 
                  icon={<Clock className="w-6 h-6 text-secondary" />}
                  title="دقة في المواعيد"
                  description="نحترم وقتكم ونلتزم بمواعيد الانطلاق والوصول بدقة متناهية."
                />
                <FeatureItem 
                  icon={<MapPin className="w-6 h-6 text-secondary" />}
                  title="تغطية واسعة"
                  description="رحلات تنطلق من أبها، خميس مشيط، وجازان لتلبية احتياجات الجنوب."
                />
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

      {/* Partners Section - NEW */}
      <PartnersSection />

      {/* Testimonials Section - NEW */}
      <TestimonialsSection />

    </Layout>
  );
}

function ServiceCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="border-none shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white group">
      <CardContent className="p-8 text-center flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-secondary transition-colors duration-300 mb-6">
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
    <div className="flex items-start gap-4">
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
