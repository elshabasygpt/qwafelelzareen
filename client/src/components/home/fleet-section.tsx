import { Button } from "@/components/ui/button";
import busImage from "@assets/stock_images/modern_luxury_coach__6d901f40.jpg";
import { Wifi, MonitorPlay, Armchair, Coffee } from "lucide-react";

export function FleetSection() {
  return (
    <section className="py-20 bg-slate-50 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          <div className="lg:w-1/2 relative">
            <div className="absolute -inset-4 bg-secondary/20 rounded-full blur-3xl opacity-50" />
            <img 
              src={busImage} 
              alt="Luxury Bus Fleet" 
              className="relative rounded-2xl shadow-2xl w-full z-10"
            />
            <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-xl shadow-xl z-20 hidden md:block">
              <div className="text-center">
                <span className="block text-3xl font-bold text-primary">2025</span>
                <span className="text-sm text-muted-foreground">موديلات حديثة</span>
              </div>
            </div>
          </div>
          
          <div className="lg:w-1/2">
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-6">أسطولنا الحديث والمجهز</h2>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              نسير رحلاتنا عبر أحدث الحافلات الفاخرة (VIP) المجهزة بكافة وسائل الراحة والترفيه، لضمان تجربة سفر مريحة وآمنة لضيوف الرحمن.
            </p>
            
            <div className="grid grid-cols-2 gap-6 mb-8">
              <Feature icon={<Armchair />} title="مقاعد واسعة ومريحة" />
              <Feature icon={<Wifi />} title="واي فاي مجاني" />
              <Feature icon={<MonitorPlay />} title="شاشات ترفيه" />
              <Feature icon={<Coffee />} title="ضيافة ومشروبات" />
            </div>
            
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
              تعرف على المزيد
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Feature({ icon, title }: { icon: React.ReactNode, title: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-white shadow-sm border border-slate-100">
      <div className="text-secondary">
        {icon}
      </div>
      <span className="font-medium text-slate-700">{title}</span>
    </div>
  );
}
