import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
    Save,
    Upload,
    Loader2,
    Phone,
    MapPin,
    Mail,
    Globe,
    Twitter,
    Instagram,
    MessageCircle,
    Building,
    FileText,
    Image as ImageIcon
} from "lucide-react";
import { Separator } from "@/components/ui/separator";

type SiteSetting = {
    id: number;
    key: string;
    value: string;
    type: 'text' | 'json' | 'image' | 'boolean';
    group: 'general' | 'contact' | 'social' | 'branding';
    label: string;
    description: string | null;
};

export default function SettingsPage() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const { data: settings = [], isLoading } = useQuery<SiteSetting[]>({
        queryKey: ['settings'],
        queryFn: api.settings.getAll,
    });

    const [formData, setFormData] = useState<Record<string, string>>({});
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        if (settings) {
            const initialData: Record<string, string> = {};
            settings.forEach(s => {
                initialData[s.key] = s.value;
            });
            setFormData(initialData);
        }
    }, [settings]);

    const updateMutation = useMutation({
        mutationFn: (data: { key: string; value: string }) => api.settings.update(data.key, data.value),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['settings'] });
            toast({ title: "تم حفظ الإعدادات بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في الحفظ",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const handleSave = (key: string) => {
        updateMutation.mutate({ key, value: formData[key] });
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        setUploading(true);
        try {
            const res = await api.upload(formData);
            setFormData(prev => ({ ...prev, [key]: res.url }));
            updateMutation.mutate({ key, value: res.url });
        } catch (error) {
            toast({
                title: "خطأ في الرفع",
                description: "تعذر رفع الصورة",
                variant: "destructive",
            });
        } finally {
            setUploading(false);
        }
    };

    const getSettingValue = (key: string) => formData[key] || '';

    const SettingField = ({
        icon: Icon,
        label,
        settingKey,
        type = "text",
        placeholder = "",
        description = "",
        options = []
    }: {
        icon: any;
        label: string;
        settingKey: string;
        type?: "text" | "textarea" | "url" | "select";
        placeholder?: string;
        description?: string;
        options?: { value: string; label: string }[];
    }) => (
        <div className="flex gap-4 items-start p-4 bg-gray-50/50 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
            <div className="mt-2 text-primary">
                <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1 space-y-2">
                <Label htmlFor={settingKey} className="text-base font-semibold text-gray-700">
                    {label}
                </Label>
                {description && <p className="text-sm text-gray-500 mb-2">{description}</p>}

                <div className="flex gap-2">
                    {type === 'textarea' ? (
                        <Textarea
                            id={settingKey}
                            value={getSettingValue(settingKey)}
                            onChange={(e) => setFormData({ ...formData, [settingKey]: e.target.value })}
                            placeholder={placeholder}
                            className="bg-white"
                            rows={3}
                        />
                    ) : type === 'select' ? (
                        <select
                            id={settingKey}
                            value={getSettingValue(settingKey)}
                            onChange={(e) => setFormData({ ...formData, [settingKey]: e.target.value })}
                            className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {options.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    ) : (
                        <Input
                            id={settingKey}
                            type={type}
                            value={getSettingValue(settingKey)}
                            onChange={(e) => setFormData({ ...formData, [settingKey]: e.target.value })}
                            placeholder={placeholder}
                            className="bg-white"
                        />
                    )}
                    <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleSave(settingKey)}
                        disabled={updateMutation.isPending}
                        title="حفظ"
                        className="shrink-0"
                    >
                        {updateMutation.isPending ?
                            <Loader2 className="h-4 w-4 animate-spin" /> :
                            <Save className="h-4 w-4" />
                        }
                    </Button>
                </div>
            </div>
        </div>
    );

    if (isLoading) {
        return <div className="p-8 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>;
    }

    return (
        <div className="space-y-8 max-w-5xl mx-auto pb-10">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-gray-900">إعدادات الموقع</h2>
                <p className="text-muted-foreground">تحكم في جميع إعدادات موقعك من مكان واحد</p>
            </div>

            {/* General Info */}
            <Card className="border-2">
                <CardHeader className="bg-gray-50">
                    <CardTitle className="flex items-center gap-2 text-gray-800">
                        <Building className="h-5 w-5" />
                        المعلومات الأساسية
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    <SettingField
                        icon={FileText}
                        label="اسم الموقع"
                        settingKey="site_title"
                        placeholder="مؤسسة قوافل الزائرين"
                    />
                    <SettingField
                        icon={FileText}
                        label="الوصف (Footer)"
                        settingKey="footer_description"
                        type="textarea"
                    />
                    <div className="flex gap-4 items-start p-4 bg-gray-50/50 rounded-lg border border-gray-100">
                        <div className="mt-2 text-primary">
                            <ImageIcon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 space-y-2">
                            <Label>شعار الموقع (Logo)</Label>
                            <div className="flex items-center gap-4">
                                {getSettingValue('site_logo') && (
                                    <img
                                        src={getSettingValue('site_logo')}
                                        alt="Logo"
                                        className="h-16 w-16 object-contain border rounded p-1 bg-white"
                                    />
                                )}
                                <div className="flex-1">
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleFileUpload(e, 'site_logo')}
                                        disabled={uploading}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Contact Info */}
            <Card className="border-2">
                <CardHeader className="bg-blue-50">
                    <CardTitle className="flex items-center gap-2 text-blue-900">
                        <Phone className="h-5 w-5" />
                        معلومات التواصل
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    <SettingField
                        icon={Phone}
                        label="رقم الهاتف"
                        settingKey="site_phone"
                        placeholder="0500000000"
                    />
                    <SettingField
                        icon={Mail}
                        label="البريد الإلكتروني"
                        settingKey="site_email"
                        type="text"
                        placeholder="info@example.com"
                    />
                    <SettingField
                        icon={MapPin}
                        label="العنوان المختصر"
                        settingKey="site_address_short"
                        placeholder="المملكة العربية السعودية"
                    />
                    <SettingField
                        icon={MapPin}
                        label="العنوان الكامل"
                        settingKey="site_address"
                        type="textarea"
                    />
                </CardContent>
            </Card>

            {/* Social Media */}
            <Card className="border-2">
                <CardHeader className="bg-purple-50">
                    <CardTitle className="flex items-center gap-2 text-purple-900">
                        <Globe className="h-5 w-5" />
                        التواصل الاجتماعي
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    <SettingField
                        icon={Twitter}
                        label="رابط Twitter (X)"
                        settingKey="twitter_url"
                        type="url"
                        placeholder="https://twitter.com/..."
                    />
                    <SettingField
                        icon={Instagram}
                        label="رابط Instagram"
                        settingKey="instagram_url"
                        type="url"
                        placeholder="https://instagram.com/..."
                    />
                    <SettingField
                        icon={Globe}
                        label="رابط Facebook"
                        settingKey="facebook_url"
                        type="url"
                        placeholder="https://facebook.com/..."
                    />
                    <SettingField
                        icon={Globe}
                        label="رابط YouTube"
                        settingKey="youtube_url"
                        type="url"
                        placeholder="https://youtube.com/..."
                    />
                    <SettingField
                        icon={Globe}
                        label="رابط TikTok"
                        settingKey="tiktok_url"
                        type="url"
                        placeholder="https://tiktok.com/..."
                    />
                </CardContent>
            </Card>

            {/* Theme Settings */}
            <Card className="border-2">
                <CardHeader className="bg-orange-50">
                    <CardTitle className="flex items-center gap-2 text-orange-900">
                        <ImageIcon className="h-5 w-5" />
                        المظهر والألوان
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="grid md:grid-cols-3 gap-6 mb-6">
                        <div className="space-y-2">
                            <Label>اللون الأساسي</Label>
                            <div className="flex gap-2">
                                <div className="w-10 h-10 rounded border shadow-sm" style={{ backgroundColor: getSettingValue('primary_color') || '#1a5f3f' }} />
                                <Input
                                    value={getSettingValue('primary_color')}
                                    onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                                    placeholder="#1a5f3f"
                                />
                                <Button size="icon" onClick={() => handleSave('primary_color')}><Save className="w-4 h-4" /></Button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>اللون الثانوي</Label>
                            <div className="flex gap-2">
                                <div className="w-10 h-10 rounded border shadow-sm" style={{ backgroundColor: getSettingValue('secondary_color') || '#d4af37' }} />
                                <Input
                                    value={getSettingValue('secondary_color')}
                                    onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                                    placeholder="#d4af37"
                                />
                                <Button size="icon" onClick={() => handleSave('secondary_color')}><Save className="w-4 h-4" /></Button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>لون التمييز (Accent)</Label>
                            <div className="flex gap-2">
                                <div className="w-10 h-10 rounded border shadow-sm" style={{ backgroundColor: getSettingValue('accent_color') || '#f59e0b' }} />
                                <Input
                                    value={getSettingValue('accent_color')}
                                    onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                                    placeholder="#f59e0b"
                                />
                                <Button size="icon" onClick={() => handleSave('accent_color')}><Save className="w-4 h-4" /></Button>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>نوع الخط</Label>
                        <div className="flex gap-2">
                            <select
                                value={getSettingValue('font_family') || 'Cairo'}
                                onChange={(e) => setFormData({ ...formData, font_family: e.target.value })}
                                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <optgroup label="خطوط شائعة">
                                    <option value="Cairo">Cairo - القاهرة</option>
                                    <option value="Tajawal">Tajawal - تجوال</option>
                                    <option value="Almarai">Almarai - المراعي</option>
                                </optgroup>
                                <optgroup label="خطوط أنيقة">
                                    <option value="Amiri">Amiri - أميري</option>
                                    <option value="Harmattan">Harmattan - هارماتان</option>
                                </optgroup>
                                <optgroup label="نسخ">
                                    <option value="Scheherazade">Scheherazade - شهرزاد</option>
                                    <option value="Lateef">Lateef - لطيف</option>
                                </optgroup>
                            </select>
                            <Button size="icon" onClick={() => handleSave('font_family')}><Save className="w-4 h-4" /></Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* WhatsApp Support Settings */}
            <Card className="border-2 border-green-200">
                <CardHeader className="bg-green-50">
                    <CardTitle className="flex items-center gap-2 text-green-900">
                        <MessageCircle className="h-5 w-5" />
                        إعدادات واتساب للدعم الفني
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    <SettingField
                        icon={MessageCircle}
                        label="تفعيل الأيقونة"
                        settingKey="whatsapp_enabled"
                        type="select"
                        options={[
                            { value: 'false', label: 'معطل' },
                            { value: 'true', label: 'مفعّل' }
                        ]}
                    />
                    <SettingField
                        icon={MessageCircle}
                        label="رقم الواتساب (مع كود البلد)"
                        settingKey="whatsapp_number"
                        placeholder="966500000000"
                        description="مثال: 966500000000 (بدون علامة + أو صفر في البداية)"
                    />
                    <SettingField
                        icon={MessageCircle}
                        label="الرسالة الافتراضية"
                        settingKey="whatsapp_message"
                        type="textarea"
                        placeholder="مرحباً، أريد الاستفسار عن خدماتكم"
                        description="الرسالة التي تظهر تلقائياً في نافذة واتساب"
                    />
                    <SettingField
                        icon={MessageCircle}
                        label="نص التلميح (Tooltip)"
                        settingKey="whatsapp_tooltip"
                        placeholder="تواصل معنا عبر واتساب"
                        description="النص الذي يظهر عند وضع المؤشر على الأيقونة"
                    />
                    <SettingField
                        icon={MessageCircle}
                        label="موضع الأيقونة"
                        settingKey="whatsapp_position"
                        type="select"
                        options={[
                            { value: 'left', label: 'يسار (افتراضي)' },
                            { value: 'right', label: 'يمين' }
                        ]}
                    />
                    <div className="bg-green-50 rounded-lg p-4">
                        <p className="text-sm text-green-900">
                            💡 <strong>نصيحة:</strong> تأكد من تفعيل الأيقونة وإدخال رقم واتساب صحيح لتظهر في الموقع.
                        </p>
                    </div>
                </CardContent>
            </Card>

            <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground text-center">
                💡 <strong>ملاحظة:</strong> التغييرات ستظهر فوراً في الموقع بعد الحفظ
            </div>
        </div>
    );
}
