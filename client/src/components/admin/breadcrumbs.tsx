import { Link, useLocation } from "wouter";
import { ChevronLeft, Home } from "lucide-react";

const routeLabels: Record<string, string> = {
    "/admin": "الرئيسية",
    "/admin/dashboard": "لوحة التحكم",
    "/admin/trips": "الرحلات",
    "/admin/bookings": "الحجوزات",
    "/admin/contacts": "رسائل التواصل",
    "/admin/settings": "إعدادات الموقع",
    "/admin/pages": "الصفحات",
    "/admin/menus": "القوائم",
    "/admin/hotels": "الفنادق",
    "/admin/fleet": "الأسطول",
    "/admin/gallery": "المعرض",
    "/admin/hero-sections": "محتوى الصفحة الرئيسية",
    "/admin/about-us": "نبذة عنا",
    "/admin/services": "خدماتنا",
    "/admin/why-choose-us": "لماذا نحن",
    "/admin/partners": "شركاؤنا",
    "/admin/testimonials": "آراء العملاء",
    "/admin/users": "المستخدمين",
};

export function Breadcrumbs() {
    const [location] = useLocation();

    const paths = location.split("/").filter(Boolean);
    const breadcrumbs: { label: string; href: string }[] = [];

    // Always start with dashboard
    if (location !== "/admin" && location !== "/admin/dashboard") {
        breadcrumbs.push({ label: "الرئيسية", href: "/admin/dashboard" });
    }

    // Build breadcrumb path
    let currentPath = "";
    paths.forEach((path, index) => {
        currentPath += `/${path}`;
        const label = routeLabels[currentPath];
        if (label && currentPath !== "/admin/dashboard") {
            breadcrumbs.push({ label, href: currentPath });
        }
    });

    if (breadcrumbs.length === 0) return null;

    return (
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            {breadcrumbs.map((crumb, index) => (
                <div key={crumb.href} className="flex items-center gap-2">
                    {index > 0 && <ChevronLeft className="h-4 w-4" />}
                    {index === breadcrumbs.length - 1 ? (
                        <span className="font-medium text-foreground">{crumb.label}</span>
                    ) : (
                        <Link href={crumb.href} className="hover:text-foreground transition-colors">
                            {crumb.label}
                        </Link>
                    )}
                </div>
            ))}
        </nav>
    );
}
