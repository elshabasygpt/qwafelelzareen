import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
    Loader2,
    Save,
    Image as ImageIcon,
    FileText,
    X,
    Plus,
    CheckCircle2,
} from "lucide-react";

export default function AboutSection() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [uploading, setUploading] = useState(false);

    const { data: companyInfo, isLoading } = useQuery({
        queryKey: ['company-info'],
        queryFn: api.companyInfo.get,
    });

    const [formData, setFormData] = useState({
        aboutUs: "",
        aboutImage: "",
        features: [] as string[],
    });

    useEffect(() => {
        if (companyInfo) {
            setFormData({
                aboutUs: (companyInfo as any).aboutUs || "",
                aboutImage: (companyInfo as any).aboutImage || "",
                features: ['خبرة تمتد لأكثر من 15 عاماً', 'أسطول حافلات موديل السنة', 'شراكات مع أرقى الفنادق', 'خدمة عملاء 24/7'],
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
                aboutUs: data.aboutUs,
                aboutImage: data.aboutImage,
                whyChooseUsImage: company.whyChooseUsImage || "",
            } as any);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['company-info'] });
            toast({ title: "تم حفظ التغييرات بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في الحفظ",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const { url } = await api.upload(file);
            setFormData({ ...formData, aboutImage: url });
            toast({ title: "تم رفع الصورة بنجاح" });
        } catch (error: any) {
            toast({
                title: "خطأ في رفع الصورة",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setUploading(false);
        }
    };

    const handleSave = () => {
        updateMutation.mutate({
            aboutUs: formData.aboutUs,
            aboutImage: formData.aboutImage,
        });
    };

    const addFeature = () => {
        setFormData({
            ...formData,
            features: [...formData.features, ""],
        });
    };

    const updateFeature = (index: number, value: string) => {
        const newFeatures = [...formData.features];
        newFeatures[index] = value;
        setFormData({ ...formData, features: newFeatures });
    };

    const removeFeature = (index: number) => {
        setFormData({
            ...formData,
            features: formData.features.filter((_, i) => i !== index),
        });
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-serif text-primary">نبذة عنا</h1>
                    <p className="text-muted-foreground mt-1">
                        إدارة محتوى قسم "نبذة عنا" في الصفحة الرئيسية
                    </p>
                </div>
                <Button onClick={handleSave} disabled={updateMutation.isPending} className="gap-2">
                    {updateMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    <Save className="h-4 w-4" />
                    حفظ التغييرات
                </Button>
            </div>

            {/* Content */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        محتوى النص
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>النص الوصفي</Label>
                        <p className="text-sm text-muted-foreground">
                            يمكنك كتابة عدة فقرات بفصلها بسطر فارغ (Enter مرتين)
                        </p>
                        <Textarea
                            value={formData.aboutUs}
                            onChange={(e) => setFormData({ ...formData, aboutUs: e.target.value })}
                            placeholder="اكتب نبذة عن الشركة..."
                            rows={10}
                            className="resize-y"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Image */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ImageIcon className="h-5 w-5" />
                        الصورة
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {formData.aboutImage && (
                        <div className="relative group">
                            <img
                                src={formData.aboutImage}
                                alt="About Us"
                                className="w-full h-64 object-cover rounded-lg"
                            />
                            <Button
                                variant="destructive"
                                size="icon"
                                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition"
                                onClick={() => setFormData({ ...formData, aboutImage: "" })}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label>رفع صورة جديدة</Label>
                        <div className="flex items-center gap-2">
                            <Input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                disabled={uploading}
                            />
                            {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
                        </div>
                        <p className="text-sm text-muted-foreground">
                            يُفضل صورة بأبعاد 800x600 بكسل
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Features */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5" />
                            الميزات
                        </CardTitle>
                        <Button onClick={addFeature} variant="outline" size="sm" className="gap-2">
                            <Plus className="h-4 w-4" />
                            إضافة ميزة
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                        هذه الميزات تُعرض في قسم "نبذة عنا" على شكل قائمة مع علامات ✓
                    </p>
                    <div className="space-y-3">
                        {formData.features.map((feature, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5 text-secondary flex-shrink-0" />
                                <Input
                                    value={feature}
                                    onChange={(e) => updateFeature(index, e.target.value)}
                                    placeholder="مثال: خبرة تمتد لأكثر من 15 عاماً"
                                    className="flex-1"
                                />
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => removeFeature(index)}
                                    className="text-red-600 hover:bg-red-50"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                        {formData.features.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                                <CheckCircle2 className="h-12 w-12 mx-auto mb-2 opacity-30" />
                                <p>لا توجد ميزات. اضغط "إضافة ميزة" لإضافة ميزة جديدة</p>
                            </div>
                        )}
                    </div>
                    <p className="text-sm text-amber-600 mt-4 bg-amber-50 p-3 rounded-md">
                        💡 <strong>ملاحظة مهمة</strong>: الميزات حالياً <strong>للعرض فقط</strong> ولا يتم حفظها في قاعدة البيانات.
                        سيتم إضافة هذه الميزة قريباً إذا كانت مطلوبة.
                    </p>
                </CardContent>
            </Card>

            <Separator />

            {/* Preview Info */}
            <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <ImageIcon className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-blue-900">معاينة التغييرات</h3>
                            <p className="text-sm text-blue-700 mt-1">
                                بعد الحفظ، يمكنك مشاهدة التغييرات في الصفحة الرئيسية
                            </p>
                            <a
                                href="/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 underline mt-2 inline-block"
                            >
                                عرض الصفحة الرئيسية ←
                            </a>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
