import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import aboutImage from "@assets/stock_images/happy_muslim_family__997ff8d7.jpg";

export function AboutSection() {
  const { data: companyInfo } = useQuery({
    queryKey: ['company-info'],
    queryFn: api.companyInfo.get,
  });

  const aboutText = (companyInfo as any)?.aboutUs || `تأسست مؤسسة قوافل الزائرين برؤية واضحة تهدف إلى تيسير رحلة ضيوف الرحمن، وتقديم خدمات نقل وإقامة تليق بمقام الزائر الكريم. نحن نجمع بين الأصالة في الضيافة العربية والحداثة في وسائل النقل والخدمات اللوجستية.

فريقنا مكون من كوادر وطنية مدربة، نضع نصب أعيننا خدمة المعتمر والزائر كشرف عظيم ومسؤولية كبرى، نسعى من خلالها لنيل الأجر ورضا العميل.`;

  const dynamicImage = (companyInfo as any)?.aboutImage;

  const paragraphs: string[] = aboutText.split('\n\n').filter((p: string) => p.trim());

  return (
    <section className="py-20 bg-white overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1">
            <Badge className="mb-4 bg-secondary/20 text-secondary-foreground hover:bg-secondary/30 border-none">من نحن</Badge>
            <h2 className="text-4xl md:text-5xl font-bold font-serif text-primary mb-6 leading-tight">
              قوافل الزائرين.. <br/>
              <span className="text-secondary">رفيقك الأمين إلى البيت العتيق</span>
            </h2>
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="text-muted-foreground text-lg leading-relaxed mb-6">
                {paragraph}
              </p>
            ))}
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['خبرة تمتد لأكثر من 15 عاماً', 'أسطول حافلات موديل السنة', 'شراكات مع أرقى الفنادق', 'خدمة عملاء 24/7'].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0" />
                  <span className="font-medium text-primary">{item}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="order-1 lg:order-2 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl rotate-1 hover:rotate-0 transition-transform duration-500">
              <img 
                src={dynamicImage || aboutImage} 
                alt="About Us" 
                className="w-full h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex items-end p-8">
                <div className="text-white">
                  <p className="font-serif text-2xl font-bold">خدمة ضيوف الرحمن شرف لنا</p>
                </div>
              </div>
            </div>
            <div className="absolute -z-10 top-10 -left-10 w-full h-full bg-secondary/10 rounded-3xl" />
          </div>
        </div>
      </div>
    </section>
  );
}
