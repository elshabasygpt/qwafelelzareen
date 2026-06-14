import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger, SidebarFooter } from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import {
    LogOut,
    Settings,
    FileText,
    Menu,
    Users,
    LayoutDashboard,
    ExternalLink,
    Hotel,
    Image as ImageIcon,
    Home,
    Calendar,
    MessageSquare,
    Bus,
    ChevronDown,
    MapPin,
    UserCheck,
    UsersRound,
    AlertCircle,
    Wallet,
    Building2,
    Receipt,
    History,
    BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "@/components/admin/breadcrumbs";
import { AdminCommandMenu } from "@/components/admin/admin-command-menu";

type MenuGroup = {
    label: string;
    icon: any;
    items: MenuItem[];
};

type MenuItem = {
    label: string;
    icon: any;
    href: string;
    badge?: number;
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const [location] = useLocation();
    const [expandedGroups, setExpandedGroups] = useState<string[]>(['general', 'المدونة', 'content', 'interaction']);

    const toggleGroup = (group: string) => {
        setExpandedGroups(prev =>
            prev.includes(group)
                ? prev.filter(g => g !== group)
                : [...prev, group]
        );
    };

    const menuGroups: MenuGroup[] = [
        {
            label: "عام",
            icon: LayoutDashboard,
            items: [
                { label: "لوحة التحكم", icon: LayoutDashboard, href: "/admin/dashboard" },
            ],
        },
        {
            label: "المحتوى",
            icon: FileText,
            items: [
                { label: "محتوى الصفحة الرئيسية", icon: Home, href: "/admin/hero-sections" },
                { label: "الصفحات", icon: FileText, href: "/admin/pages" },
                { label: "القوائم", icon: Menu, href: "/admin/menus" },
                { label: "المعرض", icon: ImageIcon, href: "/admin/gallery" },
            ],
        },
        {
            label: "المدونة",
            icon: FileText,
            items: [
                { label: "المقالات", icon: FileText, href: "/admin/blog/posts" },
                { label: "التصنيفات", icon: Menu, href: "/admin/blog/categories" },
            ],
        },
        {
            label: "الخدمات",
            icon: Hotel,
            items: [
                { label: "الرحلات", icon: Calendar, href: "/admin/trips" },
                { label: "مدن المغادرة", icon: MapPin, href: "/admin/departure-cities" },
                { label: "الفنادق", icon: Hotel, href: "/admin/hotels" },
                { label: "الأسطول", icon: Bus, href: "/admin/fleet" },
            ],
        },
        {
            label: "التفاعل",
            icon: MessageSquare,
            items: [
                { label: "الحجوزات", icon: Calendar, href: "/admin/bookings" },
                { label: "رسائل التواصل", icon: MessageSquare, href: "/admin/contacts" },
            ],
        },
        {
            label: "نظام المناديب",
            icon: UserCheck,
            items: [
                { label: "المناديب", icon: UserCheck, href: "/admin/delegates" },
                { label: "المعتمرين", icon: UsersRound, href: "/admin/pilgrims" },
                { label: "المدفوعات", icon: Wallet, href: "/admin/delegate-payments" },
            ],
        },
        {
            label: "إدارة النقل",
            icon: Bus,
            items: [
                { label: "شركات النقل", icon: Building2, href: "/admin/transport-companies" },
                { label: "الباصات", icon: Bus, href: "/admin/buses" },
                { label: "السائقين", icon: Users, href: "/admin/drivers" },
                { label: "رحلات الباصات", icon: MapPin, href: "/admin/bus-trips" },
                { label: "نقاط التجمع", icon: MapPin, href: "/admin/collection-points" },
                { label: "بلاغات السائقين", icon: AlertCircle, href: "/admin/driver-alerts" },
                { label: "تقارير السائقين", icon: BarChart3, href: "/admin/driver-reports" },
                { label: "عقود التأجير", icon: Receipt, href: "/admin/bus-rentals" },
                { label: "سجل التدقيق", icon: History, href: "/admin/bus-audit-logs" },
                { label: "تقارير الباصات", icon: BarChart3, href: "/admin/bus-reports" },
            ],
        },
        {
            label: "معلومات الشركة",
            icon: ExternalLink,
            items: [
                { label: "نبذة عنا", icon: FileText, href: "/admin/about-us" },
                { label: "خدماتنا", icon: ExternalLink, href: "/admin/services" },
                { label: "لماذا نحن", icon: ExternalLink, href: "/admin/why-choose-us" },
                { label: "شركاؤنا", icon: Users, href: "/admin/partners" },
                { label: "آراء العملاء", icon: MessageSquare, href: "/admin/testimonials" },
            ],
        },
        {
            label: "الإعدادات",
            icon: Settings,
            items: [
                { label: "إعدادات الموقع", icon: Settings, href: "/admin/settings" },
                { label: "المستخدمين", icon: Users, href: "/admin/users" },
            ],
        },
    ];

    const handleLogout = () => {
        localStorage.removeItem("isAdmin");
        window.location.href = "/admin/login";
    };

    return (
        <SidebarProvider>
            <div className="flex min-h-screen w-full" dir="rtl">
                <Sidebar side="right" className="border-l">
                    <SidebarHeader className="border-b px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                                <Bus className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Career Canvas</h2>
                                <p className="text-xs text-muted-foreground">لوحة التحكم</p>
                            </div>
                        </div>
                    </SidebarHeader>

                    <SidebarContent className="px-4 py-5 overflow-y-auto bg-white">
                        <div className="space-y-4">
                            {menuGroups.map((group, groupIndex) => (
                                <div key={groupIndex} className="space-y-2">
                                    {/* Group Header */}
                                    <button
                                        onClick={() => toggleGroup(group.label)}
                                        className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <group.icon className="h-5 w-5 text-blue-500" />
                                            <span>{group.label}</span>
                                        </div>
                                        <ChevronDown
                                            className={cn(
                                                "h-4 w-4 text-gray-400 transition-transform duration-200",
                                                expandedGroups.includes(group.label) ? "" : "-rotate-90"
                                            )}
                                        />
                                    </button>

                                    {/* Group Items */}
                                    {expandedGroups.includes(group.label) && (
                                        <SidebarMenu className="pr-1 space-y-1">
                                            {group.items.map((item) => (
                                                <SidebarMenuItem key={item.href}>
                                                    <SidebarMenuButton
                                                        asChild
                                                        isActive={location === item.href}
                                                        tooltip={item.label}
                                                        className={cn(
                                                            "w-full justify-start py-3 px-4 rounded-lg transition-colors",
                                                            location === item.href
                                                                ? "bg-blue-50 text-blue-700 border-r-3 border-blue-500"
                                                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                                        )}
                                                    >
                                                        <Link href={item.href} className="flex items-center gap-3">
                                                            <item.icon className={cn(
                                                                "h-5 w-5",
                                                                location === item.href ? "text-blue-600" : "text-gray-400"
                                                            )} />
                                                            <span className="font-medium text-[15px]">{item.label}</span>
                                                            {item.badge !== undefined && item.badge > 0 && (
                                                                <span className="mr-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                                                                    {item.badge}
                                                                </span>
                                                            )}
                                                        </Link>
                                                    </SidebarMenuButton>
                                                </SidebarMenuItem>
                                            ))}
                                        </SidebarMenu>
                                    )}
                                </div>
                            ))}
                        </div>
                    </SidebarContent>

                    <SidebarFooter className="border-t p-4">
                        <Button
                            variant="ghost"
                            onClick={handleLogout}
                            className="w-full justify-start gap-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                            <LogOut className="h-5 w-5" />
                            <span>تسجيل الخروج</span>
                        </Button>
                        <Button variant="outline" asChild className="w-full justify-start gap-2 mt-2">
                            <Link href="/">
                                <ExternalLink className="h-4 w-4" />
                                <span>عرض الموقع</span>
                            </Link>
                        </Button>
                    </SidebarFooter>
                </Sidebar>

                <main className="flex-1 flex flex-col min-h-screen bg-gray-50/50 overflow-hidden">
                    {/* Sticky Header */}
                    <header className="sticky top-0 z-30 flex h-14 md:h-16 items-center border-b bg-white px-3 md:px-6 shadow-sm">
                        <div className="flex items-center gap-2 md:gap-4">
                            <SidebarTrigger className="h-10 w-10 md:h-8 md:w-8" />
                        </div>

                        <div className="flex flex-1 items-center justify-between gap-2 md:gap-4 mr-2">
                            <Breadcrumbs />
                            <div className="hidden md:block">
                                <AdminCommandMenu />
                            </div>
                        </div>
                    </header>

                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-auto p-3 md:p-6 lg:p-8">
                        {children}
                    </div>
                </main>
            </div>
        </SidebarProvider>
    );
}
