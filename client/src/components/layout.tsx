import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Menu, X, Phone, Bus, MapPin } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "الرئيسية" },
    { href: "/trips", label: "رحلاتنا" },
    { href: "/fleet", label: "أسطولنا" },
    { href: "/hotels", label: "فنادقنا" },
    { href: "/gallery", label: "المعرض" },
    { href: "/contact", label: "اتصل بنا" },
    { href: "/admin/login", label: "دخول الإدارة" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans" dir="rtl">
      {/* Top Bar */}
      <div className="bg-primary text-primary-foreground py-2 px-4 text-sm">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              0500000000
            </span>
            <span className="hidden md:flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              المملكة العربية السعودية
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-secondary transition-colors"><i className="fab fa-twitter"></i></a>
            <a href="#" className="hover:text-secondary transition-colors"><i className="fab fa-instagram"></i></a>
            <a href="#" className="hover:text-secondary transition-colors"><i className="fab fa-whatsapp"></i></a>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-secondary group-hover:bg-secondary group-hover:text-primary transition-colors">
              <Bus className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold font-serif text-primary">قوافل الزائرين</span>
              <span className="text-xs text-muted-foreground">لخدمات العمرة والنقل</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={cn(
                  "text-lg font-medium transition-colors hover:text-primary",
                  location === link.href ? "text-primary font-bold border-b-2 border-secondary" : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/trips">
              <Button className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold">
                احجز الآن
              </Button>
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-primary"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t p-4 bg-background">
            <nav className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  className={cn(
                    "block p-2 rounded-md hover:bg-muted",
                    location === link.href ? "bg-primary/10 text-primary font-bold" : "text-foreground"
                  )}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-12 mt-12">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Bus className="w-8 h-8 text-secondary" />
              <span className="text-2xl font-bold font-serif text-white">قوافل الزائرين</span>
            </div>
            <p className="text-primary-foreground/80 leading-relaxed">
              نسعى لتقديم أفضل خدمات النقل والعمرة لضيوف الرحمن، مع التركيز على الراحة والأمان والاحترافية.
            </p>
          </div>
          
          <div>
            <h3 className="text-xl font-bold font-serif mb-4 text-secondary">روابط سريعة</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="hover:text-secondary transition-colors">الرئيسية</Link></li>
              <li><Link href="/trips" className="hover:text-secondary transition-colors">رحلاتنا</Link></li>
              <li><Link href="/booking" className="hover:text-secondary transition-colors">حجز رحلة</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-bold font-serif mb-4 text-secondary">تواصل معنا</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-secondary" />
                <span>0500000000</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-secondary" />
                <span>المملكة العربية السعودية - أبها</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-8 pt-8 border-t border-primary-foreground/10 text-center text-sm text-primary-foreground/60">
          جميع الحقوق محفوظة © مؤسسة قوافل الزائرين 2025
        </div>
      </footer>
    </div>
  );
}
