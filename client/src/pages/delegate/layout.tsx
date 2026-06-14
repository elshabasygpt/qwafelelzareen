import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    LayoutDashboard,
    UserPlus,
    Users,
    Bell,
    FileText,
    LogOut,
    Menu,
    X
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DelegateInfo {
    id: number;
    fullName: string;
    branch: string;
    status: string;
    unreadNotifications: number;
}

async function fetchDelegateMe(): Promise<DelegateInfo> {
    const res = await fetch("/api/delegate/me", { credentials: "include" });
    if (!res.ok) throw new Error("غير مصرح");
    return res.json();
}

const menuItems = [
    { href: "/delegate/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { href: "/delegate/register-pilgrim", label: "تسجيل معتمر", icon: UserPlus },
    { href: "/delegate/my-pilgrims", label: "معتمريني", icon: Users },
    { href: "/delegate/reports", label: "تقاريري", icon: FileText },
    { href: "/delegate/notifications", label: "الإشعارات", icon: Bell, badge: true },
];

export default function DelegateLayout({ children }: { children: React.ReactNode }) {
    const [location, setLocation] = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const { data: delegate, isLoading, isError } = useQuery({
        queryKey: ['delegate-me'],
        queryFn: fetchDelegateMe,
        retry: false,
    });

    useEffect(() => {
        if (isError) {
            setLocation("/admin/login");
        }
    }, [isError, setLocation]);

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
        setLocation("/admin/login");
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50" dir="rtl">
            {/* Mobile Header */}
            <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between">
                <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
                    {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
                <h1 className="font-bold text-lg">لوحة المندوب</h1>
                <div></div>
            </div>

            <div className="flex">
                {/* Sidebar */}
                <aside className={cn(
                    "fixed inset-y-0 right-0 z-50 w-64 bg-white border-l transform transition-transform lg:translate-x-0 lg:static",
                    sidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
                )}>
                    <div className="flex flex-col h-full">
                        <div className="p-6 border-b">
                            <h1 className="font-bold text-xl text-primary">لوحة المندوب</h1>
                            {delegate && (
                                <div className="mt-2">
                                    <p className="font-medium">{delegate.fullName}</p>
                                    <p className="text-sm text-muted-foreground">{delegate.branch}</p>
                                </div>
                            )}
                        </div>

                        <ScrollArea className="flex-1 py-4">
                            <nav className="px-3 space-y-1">
                                {menuItems.map((item) => {
                                    const isActive = location === item.href;
                                    return (
                                        <Button
                                            key={item.href}
                                            variant={isActive ? "secondary" : "ghost"}
                                            className={cn(
                                                "w-full justify-start gap-3",
                                                isActive && "bg-primary/10 text-primary"
                                            )}
                                            onClick={() => {
                                                setLocation(item.href);
                                                setSidebarOpen(false);
                                            }}
                                        >
                                            <item.icon className="h-5 w-5" />
                                            {item.label}
                                            {item.badge && delegate && delegate.unreadNotifications > 0 && (
                                                <Badge className="mr-auto bg-red-500">{delegate.unreadNotifications}</Badge>
                                            )}
                                        </Button>
                                    );
                                })}
                            </nav>
                        </ScrollArea>

                        <div className="p-4 border-t">
                            <Button
                                variant="ghost"
                                className="w-full justify-start gap-3 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={handleLogout}
                            >
                                <LogOut className="h-5 w-5" />
                                تسجيل الخروج
                            </Button>
                        </div>
                    </div>
                </aside>

                {/* Overlay */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Main Content */}
                <main className="flex-1 p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
