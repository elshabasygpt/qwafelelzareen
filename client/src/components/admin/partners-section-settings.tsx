import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export default function PartnersSectionSettings() {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: companyInfo } = useQuery({
        queryKey: ['company-info'],
        queryFn: api.companyInfo.get,
    });

    const [settings, setSettings] = useState({
        partnersTitle: "",
        partnersDescription: "",
        partnersTab1Name: "",
        partnersTab2Name: "",
        partnersTab3Name: "",
    });

    useEffect(() => {
        if (companyInfo) {
            const info = companyInfo as any;
            setSettings({
                partnersTitle: info.partnersTitle || "شركاؤنا في الخير والنجاح",
                partnersDescription: info.partnersDescription || "نعتز بشراكاتنا الاستراتيجية مع كبرى الجهات والمؤسسات لتقديم أفضل الخدمات",
                partnersTab1Name: info.partnersTab1Name || "شركاء النجاح",
                partnersTab2Name: info.partnersTab2Name || "الجمعيات الخيرية",
                partnersTab3Name: info.partnersTab3Name || "أهل الخير الداعمين",
            });
        }
    }, [companyInfo]);

    const updateMutation = useMutation({
        mutationFn: (data: any) => {
            const company = companyInfo as any || {};
            return api.companyInfo.update({
                phone1: company.phone1 || "",
                phone2: company.phone2 || "",
                email1: company.email1 || "",
                email2: company.email2 || "",
                address: company.address || "",
                city: company.city || "",
                workHoursWeekdays: company.workHoursWeekdays || "",
                workHoursFriday: company.workHoursFriday || "",
                mapUrl: company.mapUrl || "",
                whatsapp: company.whatsapp || "",
                aboutUs: company.aboutUs || "",
                aboutImage: company.aboutImage || "",
                whyChooseUsImage: company.whyChooseUsImage || "",
                ...data
            } as any);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['company-info'] });
            toast({ title: "تم حفظ إعدادات القسم بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في الحفظ",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const handleSave = () => {
        updateMutation.mutate(settings);
    };

    return (
        <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
                {/* Title */}
                <div className="space-y-2 md:col-span-2">
                    <Label>العنوان الرئيسي</Label>
                    <Input
                        value={settings.partnersTitle}
                        onChange={(e) => setSettings({ ...settings, partnersTitle: e.target.value })}
                        placeholder="شركاؤنا في الخير والنجاح"
                    />
                    <p className="text-xs text-muted-foreground">العنوان الظاهر في أعلى القسم</p>
                </div>

                {/* Description */}
                <div className="space-y-2 md:col-span-2">
                    <Label>الوصف التعريفي</Label>
                    <Input
                        value={settings.partnersDescription}
                        onChange={(e) => setSettings({ ...settings, partnersDescription: e.target.value })}
                        placeholder="نعتز بشراكاتنا الاستراتيجية..."
                    />
                    <p className="text-xs text-muted-foreground">الوصف الظاهر أسفل العنوان</p>
                </div>

                {/* Tab Names */}
                <div className="space-y-2">
                    <Label>اسم التبويب الأول</Label>
                    <Input
                        value={settings.partnersTab1Name}
                        onChange={(e) => setSettings({ ...settings, partnersTab1Name: e.target.value })}
                        placeholder="شركاء النجاح"
                    />
                </div>

                <div className="space-y-2">
                    <Label>اسم التبويب الثاني</Label>
                    <Input
                        value={settings.partnersTab2Name}
                        onChange={(e) => setSettings({ ...settings, partnersTab2Name: e.target.value })}
                        placeholder="الجمعيات الخيرية"
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <Label>اسم التبويب الثالث</Label>
                    <Input
                        value={settings.partnersTab3Name}
                        onChange={(e) => setSettings({ ...settings, partnersTab3Name: e.target.value })}
                        placeholder="أهل الخير الداعمين"
                    />
                </div>
            </div>

            <Button onClick={handleSave} disabled={updateMutation.isPending} className="w-full">
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                حفظ الإعدادات
            </Button>

            <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-purple-900">
                    💡 <strong>نصيحة:</strong> هذه الإعدادات تتحكم في مظهر قسم الشركاء في الصفحة الرئيسية.
                </p>
            </div>
        </div>
    );
}
