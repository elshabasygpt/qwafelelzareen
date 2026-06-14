import { useState, useEffect } from "react";
import { compressImage } from "@/lib/image-compression";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
    ThumbsUp,
    Loader2,
    Eye,
    PlusCircle,
    Pencil,
    Trash2,
    ArrowUp,
    ArrowDown,
    Star,
    Shield,
    Zap,
    Heart,
    Users,
    Clock,
    CheckCircle,
    Award,
    Target,
    TrendingUp,
    Briefcase,
} from "lucide-react";

const iconOptions = [
    { value: "star", label: "نجمة", icon: Star },
    { value: "shield", label: "درع", icon: Shield },
    { value: "zap", label: "برق", icon: Zap },
    { value: "heart", label: "قلب", icon: Heart },
    { value: "users", label: "مستخدمين", icon: Users },
    { value: "clock", label: "ساعة", icon: Clock },
    { value: "check", label: "علامة", icon: CheckCircle },
    { value: "award", label: "جائزة", icon: Award },
    { value: "target", label: "هدف", icon: Target },
    { value: "trending", label: "تزايد", icon: TrendingUp },
    { value: "briefcase", label: "حقيبة", icon: Briefcase },
];

export default function AdminWhyChooseUs() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedReason, setSelectedReason] = useState<any>(null);
    const [editReason, setEditReason] = useState<any>(null);
    const [showAddDialog, setShowAddDialog] = useState(false);

    const { toast } = useToast();
    const queryClient = useQueryClient();

    const [reasonForm, setReasonForm] = useState({
        title: "",
        description: "",
        icon: "star",
        order: 0,
    });

    const { data: reasons, isLoading } = useQuery({
        queryKey: ['whyChooseUs'],
        queryFn: api.whyChooseUs.getAll,
    });

    const createReasonMutation = useMutation({
        mutationFn: api.whyChooseUs.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['whyChooseUs'] });
            toast({ title: "تمت إضافة السبب بنجاح" });
            setShowAddDialog(false);
            resetForm();
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في إضافة السبب",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updateReasonMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => api.whyChooseUs.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['whyChooseUs'] });
            toast({ title: "تم تحديث السبب بنجاح" });
            setEditReason(null);
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في تحديث السبب",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deleteReasonMutation = useMutation({
        mutationFn: api.whyChooseUs.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['whyChooseUs'] });
            toast({ title: "تم حذف السبب بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في حذف السبب",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const handleSubmit = () => {
        if (!reasonForm.title || !reasonForm.description) {
            toast({
                title: "بيانات ناقصة",
                description: "يرجى ملء جميع الحقول المطلوبة",
                variant: "destructive",
            });
            return;
        }

        createReasonMutation.mutate(reasonForm);
    };

    const handleUpdate = () => {
        if (!editReason) return;
        updateReasonMutation.mutate({
            id: editReason.id,
            data: editReason,
        });
    };

    const moveReason = (id: number, direction: 'up' | 'down') => {
        const sortedReasons = [...(reasons || [])].sort((a, b) => a.order - b.order);
        const index = sortedReasons.findIndex(r => r.id === id);

        if (direction === 'up' && index > 0) {
            const current = sortedReasons[index];
            const previous = sortedReasons[index - 1];
            updateReasonMutation.mutate({ id: current.id, data: { ...current, order: previous.order } });
            updateReasonMutation.mutate({ id: previous.id, data: { ...previous, order: current.order } });
        } else if (direction === 'down' && index < sortedReasons.length - 1) {
            const current = sortedReasons[index];
            const next = sortedReasons[index + 1];
            updateReasonMutation.mutate({ id: current.id, data: { ...current, order: next.order } });
            updateReasonMutation.mutate({ id: next.id, data: { ...next, order: current.order } });
        }
    };

    const resetForm = () => {
        setReasonForm({
            title: "",
            description: "",
            icon: "star",
            order: (reasons?.length || 0) + 1,
        });
    };

    const getIcon = (iconName: string) => {
        const option = iconOptions.find(opt => opt.value === iconName);
        const IconComponent = option?.icon || Star;
        return <IconComponent className="h-5 w-5" />;
    };

    const filteredReasons = reasons
        ?.filter((reason: any) =>
            searchTerm === "" ||
            reason.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            reason.description.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a: any, b: any) => a.order - b.order);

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
                    <h1 className="text-3xl font-bold font-serif text-primary">لماذا نحن</h1>
                    <p className="text-muted-foreground mt-1">
                        إجمالي الأسباب: {reasons?.length || 0}
                    </p>
                </div>
                <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                    <PlusCircle className="h-4 w-4" />
                    إضافة سبب
                </Button>
            </div>

            {/* Section Settings */}
            <Card className="border-2 border-blue-200">
                <CardHeader className="bg-blue-50">
                    <CardTitle className="flex items-center gap-2 text-blue-900">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826 3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        إعدادات القسم
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                    <WhyChooseUsSectionSettings />
                </CardContent>
            </Card>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="max-w-md">
                        <Label>البحث</Label>
                        <Input
                            placeholder="ابحث في الأسباب..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Reasons Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ThumbsUp className="h-5 w-5" />
                        قائمة الأسباب
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredReasons && filteredReasons.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-16">الترتيب</TableHead>
                                    <TableHead className="w-16">الأيقونة</TableHead>
                                    <TableHead>العنوان</TableHead>
                                    <TableHead>الوصف</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredReasons.map((reason: any, index: number) => (
                                    <TableRow key={reason.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => moveReason(reason.id, 'up')}
                                                    disabled={index === 0}
                                                >
                                                    <ArrowUp className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => moveReason(reason.id, 'down')}
                                                    disabled={index === filteredReasons.length - 1}
                                                >
                                                    <ArrowDown className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-primary">{getIcon(reason.icon)}</div>
                                        </TableCell>
                                        <TableCell className="font-medium">{reason.title}</TableCell>
                                        <TableCell className="max-w-md truncate">{reason.description}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setSelectedReason(reason)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setEditReason(reason)}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="outline" size="sm">
                                                            <Trash2 className="h-4 w-4 text-red-600" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                سيتم حذف "{reason.title}" نهائياً ولا يمكن التراجع عن هذا الإجراء.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => deleteReasonMutation.mutate(reason.id)}
                                                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                            >
                                                                حذف
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-12 text-muted-foreground">
                            <ThumbsUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">لا توجد أسباب</p>
                            <p className="text-sm">لم يتم إضافة أي أسباب بعد</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Dialogs - same as Services */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>إضافة سبب جديد</DialogTitle>
                    </DialogHeader>
                    <ReasonForm form={reasonForm} setForm={setReasonForm} getIcon={getIcon} />
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddDialog(false)}>إلغاء</Button>
                        <Button onClick={handleSubmit} disabled={createReasonMutation.isPending}>
                            {createReasonMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            حفظ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!editReason} onOpenChange={() => setEditReason(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>تعديل السبب</DialogTitle>
                    </DialogHeader>
                    {editReason && (
                        <ReasonForm form={editReason} setForm={setEditReason} getIcon={getIcon} />
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditReason(null)}>إلغاء</Button>
                        <Button onClick={handleUpdate} disabled={updateReasonMutation.isPending}>
                            {updateReasonMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            تحديث
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!selectedReason} onOpenChange={() => setSelectedReason(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>تفاصيل السبب</DialogTitle>
                    </DialogHeader>
                    {selectedReason && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                                    {getIcon(selectedReason.icon)}
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">العنوان</Label>
                                    <p className="font-medium text-lg">{selectedReason.title}</p>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-muted-foreground">الوصف</Label>
                                <p className="text-sm bg-muted p-3 rounded-md">{selectedReason.description}</p>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

function ReasonForm({ form, setForm, getIcon }: any) {
    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label>العنوان *</Label>
                <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="مثال: خبرة 20 عام"
                />
            </div>
            <div className="space-y-2">
                <Label>الوصف *</Label>
                <Textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="وصف السبب..."
                    rows={4}
                />
            </div>
            <div className="space-y-2">
                <Label>الأيقونة</Label>
                <Select value={form.icon} onValueChange={(value) => setForm({ ...form, icon: value })}>
                    <SelectTrigger>
                        <SelectValue>
                            <div className="flex items-center gap-2">
                                {getIcon(form.icon)}
                                <span>{iconOptions.find(opt => opt.value === form.icon)?.label}</span>
                            </div>
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {iconOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                <div className="flex items-center gap-2">
                                    <option.icon className="h-4 w-4" />
                                    <span>{option.label}</span>
                                </div>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}

function WhyChooseUsSectionSettings() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [uploading, setUploading] = useState(false);

    const { data: companyInfo } = useQuery({
        queryKey: ['company-info'],
        queryFn: api.companyInfo.get,
    });

    const [settings, setSettings] = useState({
        whyChooseUsTitle: "",
        whyChooseUsImage: "",
        whyChooseUsButtonText: "",
        whyChooseUsButtonLink: "",
    });

    useEffect(() => {
        if (companyInfo) {
            const info = companyInfo as any;
            setSettings({
                whyChooseUsTitle: info.whyChooseUsTitle || "لماذا تختار قوافل الزائرين؟",
                whyChooseUsImage: info.whyChooseUsImage || "",
                whyChooseUsButtonText: info.whyChooseUsButtonText || "احجز رحلتك القادمة",
                whyChooseUsButtonLink: info.whyChooseUsButtonLink || "/trips",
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
                whyChooseUsImage: data.whyChooseUsImage,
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

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setUploading(true);
        try {
            const compressedFile = await compressImage(file);
            const { url } = await api.upload(compressedFile);
            setSettings({ ...settings, whyChooseUsImage: url });
            updateMutation.mutate({ ...settings, whyChooseUsImage: url });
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
        updateMutation.mutate(settings);
    };

    return (
        <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
                {/* Title */}
                <div className="space-y-2 md:col-span-2">
                    <Label>العنوان الرئيسي</Label>
                    <Input
                        value={settings.whyChooseUsTitle}
                        onChange={(e) => setSettings({ ...settings, whyChooseUsTitle: e.target.value })}
                        placeholder="لماذا تختار قوافل الزائرين؟"
                    />
                    <p className="text-xs text-muted-foreground">العنوان الظاهر في أعلى القسم</p>
                </div>

                {/* Button Text */}
                <div className="space-y-2">
                    <Label>نص زر الحجز</Label>
                    <Input
                        value={settings.whyChooseUsButtonText}
                        onChange={(e) => setSettings({ ...settings, whyChooseUsButtonText: e.target.value })}
                        placeholder="احجز رحلتك القادمة"
                    />
                </div>

                {/* Button Link */}
                <div className="space-y-2">
                    <Label>رابط زر الحجز</Label>
                    <Input
                        value={settings.whyChooseUsButtonLink}
                        onChange={(e) => setSettings({ ...settings, whyChooseUsButtonLink: e.target.value })}
                        placeholder="/trips"
                    />
                </div>
            </div>

            {/* Image */}
            <div className="space-y-2">
                <Label>صورة القسم</Label>
                {settings.whyChooseUsImage && (
                    <div className="relative group">
                        <img
                            src={settings.whyChooseUsImage}
                            alt="Why Choose Us"
                            className="w-full h-48 object-cover rounded-lg"
                        />
                        <Button
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition"
                            onClick={() => {
                                setSettings({ ...settings, whyChooseUsImage: "" });
                                updateMutation.mutate({ ...settings, whyChooseUsImage: "" });
                            }}
                        >
                            حذف
                        </Button>
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploading}
                        className="flex-1"
                    />
                    {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
                </div>
                <p className="text-xs text-muted-foreground">صورة المسجد الظاهرة في القسم (400×600 بكسل مناسب). سيتم ضغط الصورة تلقائياً.</p>
            </div>

            <Button onClick={handleSave} disabled={updateMutation.isPending} className="w-full">
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                حفظ الإعدادات
            </Button>

            <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                    💡 <strong>نصيحة:</strong> العنوان والصورة سيظهران في الصفحة الرئيسية. يمكنك تخصيصهما لتعكس هوية الشركة.
                </p>
            </div>
        </div>
    );
}
