import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Menu, X, Phone, Bus, MapPin, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { WhatsAppWidget } from "./whatsapp-widget";

const defaultNavLinks = [
  { url: "/", label: "الرئيسية" },
  { url: "/trips", label: "رحلاتنا" },
  { url: "/fleet", label: "أسطولنا" },
  { url: "/hotels", label: "فنادقنا" },
  { url: "/gallery", label: "المعرض" },
  { url: "/blog", label: "المدونة" },
  { url: "/contact", label: "اتصل بنا" },
  { url: "/admin/login", label: "دخول الإدارة" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { data: settingsArray = [] } = useQuery({
    queryKey: ['settings'],
    queryFn: api.settings.getAll,
  });

  const { data: headerMenuItems = [] } = useQuery({
    queryKey: ['menuItems', 'header'],
    queryFn: () => api.menuItems.getAll('header'),
  });

  const { data: footer1MenuItems = [] } = useQuery({
    queryKey: ['menuItems', 'footer_1'],
    queryFn: () => api.menuItems.getAll('footer_1'),
  });

  const { data: footer2MenuItems = [] } = useQuery({
    queryKey: ['menuItems', 'footer_2'],
    queryFn: () => api.menuItems.getAll('footer_2'),
  });

  const settings = settingsArray.reduce((acc: any, item: any) => {
    acc[item.key] = item.value;
    return acc;
  }, {});

  // Filter visible items
  const visibleHeaderItems = headerMenuItems.filter((item: any) => item.isVisible !== 0);
  const visibleFooter1Items = footer1MenuItems.filter((item: any) => item.isVisible !== 0);
  const visibleFooter2Items = footer2MenuItems.filter((item: any) => item.isVisible !== 0);

  let navLinks = visibleHeaderItems.length > 0
    ? [...visibleHeaderItems].sort((a: any, b: any) => a.order - b.order)
    : [...defaultNavLinks];

  // Ensure Blog link is present
  if (!navLinks.find((l: any) => l.url === '/blog')) {
    const contactIndex = navLinks.findIndex((l: any) => l.url === '/contact');
    const blogLink = { url: "/blog", label: "المدونة", id: "blog-manual" };

    if (contactIndex !== -1) {
      navLinks.splice(contactIndex, 0, blogLink);
    } else {
      navLinks.push(blogLink);
    }
  }

  const footer1Links = visibleFooter1Items.sort((a: any, b: any) => a.order - b.order);
  const footer2Links = visibleFooter2Items.sort((a: any, b: any) => a.order - b.order);

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans" dir="rtl">
      {/* Top Bar */}
      <div className="bg-primary text-primary-foreground py-2 px-4 text-sm">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              {settings.site_phone || "0500000000"}
            </span>
            <span className="hidden md:flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              {settings.site_address_short || "المملكة العربية السعودية"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            {settings.twitter_url && <a href={settings.twitter_url} className="hover:text-secondary transition-colors"><i className="fab fa-twitter"></i></a>}
            {settings.instagram_url && <a href={settings.instagram_url} className="hover:text-secondary transition-colors"><i className="fab fa-instagram"></i></a>}
            {settings.whatsapp_url && <a href={settings.whatsapp_url} className="hover:text-secondary transition-colors"><i className="fab fa-whatsapp"></i></a>}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
        <div className="container mx-auto px-3 md:px-4 h-16 md:h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 md:gap-3 group">
            {settings.site_logo ? (
              <img
                src={settings.site_logo}
                alt="Logo"
                className="w-10 h-10 md:w-12 md:h-12 object-contain"
              />
            ) : (
              <div className="w-9 h-9 md:w-10 md:h-10 bg-primary rounded-lg flex items-center justify-center text-secondary group-hover:bg-secondary group-hover:text-primary transition-colors">
                <Bus className="w-5 h-5 md:w-6 md:h-6" />
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-base md:text-xl font-bold font-serif text-primary leading-tight">{settings.site_title || "قوافل الزائرين"}</span>
              <span className="text-[10px] md:text-xs text-muted-foreground hidden sm:block">{settings.site_tagline || "لخدمات العمرة والنقل"}</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
            {navLinks.map((link: any) => (
              <Link
                key={link.id || link.url}
                href={link.url}
                className={cn(
                  "text-base xl:text-lg font-medium transition-colors hover:text-primary",
                  location === link.url ? "text-primary font-bold border-b-2 border-secondary" : "text-muted-foreground"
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
            className="lg:hidden p-2 text-primary"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t p-4 bg-background">
            <nav className="flex flex-col gap-4">
              {navLinks.map((link: any) => (
                <Link
                  key={link.id || link.url}
                  href={link.url}
                  className={cn(
                    "block p-2 rounded-md hover:bg-muted",
                    location === link.url ? "bg-primary/10 text-primary font-bold" : "text-foreground"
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
              {settings.site_logo ? (
                <img
                  src={settings.site_logo}
                  alt="Logo"
                  className="w-10 h-10 object-contain"
                />
              ) : (
                <Bus className="w-8 h-8 text-secondary" />
              )}
              <span className="text-2xl font-bold font-serif text-white">{settings.site_title || "قوافل الزائرين"}</span>
            </div>
            <p className="text-primary-foreground/80 leading-relaxed">
              {settings.footer_description || "نسعى لتقديم أفضل خدمات النقل والعمرة لضيوف الرحمن، مع التركيز على الراحة والأمان والاحترافية."}
            </p>
          </div>

          <div>
            <h3 className="text-xl font-bold font-serif mb-4 text-secondary">روابط سريعة</h3>
            <ul className="space-y-2">
              {footer1Links.length > 0 ? footer1Links.map((link: any) => (
                <li key={link.id}><Link href={link.url} className="hover:text-secondary transition-colors">{link.label}</Link></li>
              )) : (
                <>
                  <li><Link href="/" className="hover:text-secondary transition-colors">الرئيسية</Link></li>
                  <li><Link href="/trips" className="hover:text-secondary transition-colors">رحلاتنا</Link></li>
                  <li><Link href="/booking" className="hover:text-secondary transition-colors">حجز رحلة</Link></li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-bold font-serif mb-4 text-secondary">تواصل معنا</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-secondary" />
                <span>{settings.site_phone || "0500000000"}</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-secondary" />
                <span>{settings.site_address || "المملكة العربية السعودية - أبها"}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-8 pt-8 border-t border-primary-foreground/10 text-center text-sm text-primary-foreground/60">
          جميع الحقوق محفوظة © {settings.site_title || "مؤسسة قوافل الزائرين"} {new Date().getFullYear()}
        </div>
      </footer>
      <WhatsAppWidget />
    </div>
  );
}
