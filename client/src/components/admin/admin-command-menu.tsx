import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import {
    LayoutDashboard,
    FileText,
    Menu,
    Image as ImageIcon,
    Calendar,
    Hotel,
    Bus,
    MessageSquare,
    Users,
    Settings,
    ExternalLink,
    Home,
    LogOut,
    Search
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function AdminCommandMenu() {
    const [open, setOpen] = useState(false);
    const [, setLocation] = useLocation();

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((open) => !open);
            }
        };

        document.addEventListener("keydown", down);
        return () => document.removeEventListener("keydown", down);
    }, []);

    const runCommand = (command: () => void) => {
        setOpen(false);
        command();
    };

    return (
        <>
            <Button
                variant="outline"
                className="w-full md:w-64 justify-between text-muted-foreground bg-background/50 backdrop-blur-sm border-slate-200"
                onClick={() => setOpen(true)}
            >
                <div className="flex items-center gap-2">
                    <Search className="w-4 h-4" />
                    <span>بحث سريع...</span>
                </div>
                <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                    <span className="text-xs">Ctrl</span>K
                </kbd>
            </Button>

            <CommandDialog open={open} onOpenChange={setOpen}>
                <CommandInput placeholder="ابحث عن صفحة أو قسم..." />
                <CommandList className="text-right" dir="rtl">
                    <CommandEmpty>لا توجد نتائج.</CommandEmpty>

                    <CommandGroup heading="عام">
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/dashboard"))}>
                            <LayoutDashboard className="ml-2 h-4 w-4" />
                            <span>لوحة التحكم</span>
                        </CommandItem>
                    </CommandGroup>

                    <CommandSeparator />

                    <CommandGroup heading="المحتوى">
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/hero-sections"))}>
                            <Home className="ml-2 h-4 w-4" />
                            <span>محتوى الصفحة الرئيسية</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/pages"))}>
                            <FileText className="ml-2 h-4 w-4" />
                            <span>الصفحات</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/menus"))}>
                            <Menu className="ml-2 h-4 w-4" />
                            <span>القوائم</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/gallery"))}>
                            <ImageIcon className="ml-2 h-4 w-4" />
                            <span>المعرض</span>
                        </CommandItem>
                    </CommandGroup>

                    <CommandSeparator />

                    <CommandGroup heading="الخدمات">
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/trips"))}>
                            <Calendar className="ml-2 h-4 w-4" />
                            <span>الرحلات</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/hotels"))}>
                            <Hotel className="ml-2 h-4 w-4" />
                            <span>الفنادق</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/fleet"))}>
                            <Bus className="ml-2 h-4 w-4" />
                            <span>الأسطول</span>
                        </CommandItem>
                    </CommandGroup>

                    <CommandSeparator />

                    <CommandGroup heading="التفاعل">
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/bookings"))}>
                            <Calendar className="ml-2 h-4 w-4" />
                            <span>الحجوزات</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/contacts"))}>
                            <MessageSquare className="ml-2 h-4 w-4" />
                            <span>رسائل التواصل</span>
                        </CommandItem>
                    </CommandGroup>

                    <CommandSeparator />

                    <CommandGroup heading="معلومات الشركة">
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/about-us"))}>
                            <FileText className="ml-2 h-4 w-4" />
                            <span>نبذة عنا</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/services"))}>
                            <ExternalLink className="ml-2 h-4 w-4" />
                            <span>خدماتنا</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/why-choose-us"))}>
                            <ExternalLink className="ml-2 h-4 w-4" />
                            <span>لماذا نحن</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/partners"))}>
                            <Users className="ml-2 h-4 w-4" />
                            <span>شركاؤنا</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/testimonials"))}>
                            <MessageSquare className="ml-2 h-4 w-4" />
                            <span>آراء العملاء</span>
                        </CommandItem>
                    </CommandGroup>

                    <CommandSeparator />

                    <CommandGroup heading="الإعدادات">
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/settings"))}>
                            <Settings className="ml-2 h-4 w-4" />
                            <span>إعدادات الموقع</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => setLocation("/admin/users"))}>
                            <Users className="ml-2 h-4 w-4" />
                            <span>المستخدمين</span>
                        </CommandItem>
                    </CommandGroup>

                    <CommandSeparator />

                    <CommandGroup heading="أخرى">
                        <CommandItem onSelect={() => runCommand(() => setLocation("/"))}>
                            <ExternalLink className="ml-2 h-4 w-4" />
                            <span>عرض الموقع</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => {
                            localStorage.removeItem("isAdmin");
                            window.location.href = "/admin/login";
                        })}>
                            <LogOut className="ml-2 h-4 w-4 text-red-500" />
                            <span className="text-red-500">تسجيل الخروج</span>
                        </CommandItem>
                    </CommandGroup>

                </CommandList>
            </CommandDialog>
        </>
    );
}
