import { useState, useEffect } from "react";
import { compressImage } from "@/lib/image-compression";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PartnersSectionSettings from "@/components/admin/partners-section-settings";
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
    Handshake,
    Loader2,
    Eye,
    PlusCircle,
    Pencil,
    Trash2,
    ArrowUp,
    ArrowDown,
    Upload,
} from "lucide-react";

export default function AdminPartners() {
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [selectedPartner, setSelectedPartner] = useState<any>(null);
    const [editPartner, setEditPartner] = useState<any>(null);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [uploading, setUploading] = useState(false);

    const { toast } = useToast();
    const queryClient = useQueryClient();

    const [partnerForm, setPartnerForm] = useState<{
        name: string;
        description: string;
        image: string;
        type: "success" | "charity" | "supporter";
        order: number;
    }>({
        name: "",
        description: "",
        type: "success",
        image: "",
        order: 0,
    });

    const { data: partners, isLoading } = useQuery({
        queryKey: ['partners'],
        queryFn: api.partners.getAll,
    });

    const createPartnerMutation = useMutation({
        mutationFn: api.partners.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['partners'] });
            toast({ title: "تمت إضافة الشريك بنجاح" });
            setShowAddDialog(false);
            resetForm();
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في إضافة الشريك",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updatePartnerMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => api.partners.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['partners'] });
            toast({ title: "تم تحديث الشريك بنجاح" });
            setEditPartner(null);
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في تحديث الشريك",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deletePartnerMutation = useMutation({
        mutationFn: api.partners.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['partners'] });
            toast({ title: "تم حذف الشريك بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في حذف الشريك",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, form: any, setForm: any) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const compressedFile = await compressImage(file);
            const result = await api.upload(compressedFile);
            setForm({ ...form, image: result.url });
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

    const handleSubmit = () => {
        if (!partnerForm.name || !partnerForm.image) {
            toast({
                title: "بيانات ناقصة",
                description: "يرجى ملء جميع الحقول ورفع الصورة",
                variant: "destructive",
            });
            return;
        }

        createPartnerMutation.mutate(partnerForm);
    };

    const handleUpdate = () => {
        if (!editPartner) return;
        updatePartnerMutation.mutate({
            id: editPartner.id,
            data: editPartner,
        });
    };

    const movePartner = (id: number, direction: 'up' | 'down') => {
        const sortedPartners = [...(partners || [])].sort((a, b) => a.order - b.order);
        const index = sortedPartners.findIndex(p => p.id === id);

        if (direction === 'up' && index > 0) {
            const current = sortedPartners[index];
            const previous = sortedPartners[index - 1];
            updatePartnerMutation.mutate({ id: current.id, data: { ...current, order: previous.order } });
            updatePartnerMutation.mutate({ id: previous.id, data: { ...previous, order: current.order } });
        } else if (direction === 'down' && index < sortedPartners.length - 1) {
            const current = sortedPartners[index];
            const next = sortedPartners[index + 1];
            updatePartnerMutation.mutate({ id: current.id, data: { ...current, order: next.order } });
            updatePartnerMutation.mutate({ id: next.id, data: { ...next, order: current.order } });
        }
    };

    const resetForm = () => {
        setPartnerForm({
            name: "",
            description: "",
            type: "success",
            image: "",
            order: (partners?.length || 0) + 1,
        });
    };

    const getTypeBadge = (type: string) => {
        const badges = {
            success: { label: "شريك نجاح", className: "bg-green-100 text-green-800" },
            charity: { label: "شريك خيري", className: "bg-blue-100 text-blue-800" },
            supporter: { label: "داعم", className: "bg-purple-100 text-purple-800" },
        };
        const badge = badges[type as keyof typeof badges] || badges.success;
        return <Badge className={badge.className}>{badge.label}</Badge>;
    };

    const filteredPartners = partners
        ?.filter((partner: any) => {
            const matchesType = typeFilter === "all" || partner.type === typeFilter;
            const matchesSearch =
                searchTerm === "" ||
                partner.name.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesType && matchesSearch;
        })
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
                    <h1 className="text-3xl font-bold font-serif text-primary">شركاؤنا</h1>
                    <p className="text-muted-foreground mt-1">
                        إجمالي الشركاء: {partners?.length || 0}
                    </p>
                </div>
                <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                    <PlusCircle className="h-4 w-4" />
                    إضافة شريك
                </Button>
            </div>

            {/* Section Settings */}
            <Card className="border-2 border-purple-200">
                <CardHeader className="bg-purple-50">
                    <CardTitle className="flex items-center gap-2 text-purple-900">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        إعدادات القسم
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                    <PartnersSectionSettings />
                </CardContent>
            </Card>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <Label>البحث</Label>
                            <Input
                                placeholder="ابحث بالاسم..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>النوع</Label>
                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="success">شريك نجاح</SelectItem>
                                    <SelectItem value="charity">شريك خيري</SelectItem>
                                    <SelectItem value="supporter">داعم</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-end">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setSearchTerm("");
                                    setTypeFilter("all");
                                }}
                                className="w-full"
                            >
                                إعادة تعيين
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Partners Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Handshake className="h-5 w-5" />
                        قائمة الشركاء
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredPartners && filteredPartners.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-16">الترتيب</TableHead>
                                    <TableHead>الصورة</TableHead>
                                    <TableHead>الاسم</TableHead>
                                    <TableHead>الوصف</TableHead>
                                    <TableHead>النوع</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPartners.map((partner: any, index: number) => (
                                    <TableRow key={partner.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => movePartner(partner.id, 'up')}
                                                    disabled={index === 0}
                                                >
                                                    <ArrowUp className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => movePartner(partner.id, 'down')}
                                                    disabled={index === filteredPartners.length - 1}
                                                >
                                                    <ArrowDown className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <img src={partner.image} alt={partner.name} className="h-10 w-20 object-contain" />
                                        </TableCell>
                                        <TableCell className="font-medium">{partner.name}</TableCell>
                                        <TableCell>{getTypeBadge(partner.type)}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setSelectedPartner(partner)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setEditPartner(partner)}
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
                                                                سيتم حذف "{partner.name}" نهائياً ولا يمكن التراجع عن هذا الإجراء.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => deletePartnerMutation.mutate(partner.id)}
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
                            <Handshake className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">لا توجد شركاء</p>
                            <p className="text-sm">لم يتم إضافة أي شركاء بعد</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add/Edit Dialogs and View Dialog similar to Services page... */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent className="max-w-xl">
                    <DialogHeader>
                        <DialogTitle>إضافة شريك جديد</DialogTitle>
                    </DialogHeader>
                    <PartnerForm
                        form={partnerForm}
                        setForm={setPartnerForm}
                        uploading={uploading}
                        onImageUpload={handleImageUpload}
                    />
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddDialog(false)}>إلغاء</Button>
                        <Button onClick={handleSubmit} disabled={createPartnerMutation.isPending}>
                            {createPartnerMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            حفظ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!editPartner} onOpenChange={() => setEditPartner(null)}>
                <DialogContent className="max-w-xl">
                    <DialogHeader>
                        <DialogTitle>تعديل الشريك</DialogTitle>
                    </DialogHeader>
                    {editPartner && (
                        <PartnerForm
                            form={editPartner}
                            setForm={setEditPartner}
                            uploading={uploading}
                            onImageUpload={handleImageUpload}
                        />
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditPartner(null)}>إلغاء</Button>
                        <Button onClick={handleUpdate} disabled={updatePartnerMutation.isPending}>
                            {updatePartnerMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            تحديث
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!selectedPartner} onOpenChange={() => setSelectedPartner(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>تفاصيل الشريك</DialogTitle>
                    </DialogHeader>
                    {selectedPartner && (
                        <div className="space-y-4">
                            <img src={selectedPartner.image} alt={selectedPartner.name} className="w-full h-32 object-contain rounded-lg bg-gray-50" />
                            <div className="space-y-1">
                                <Label className="text-muted-foreground">الاسم</Label>
                                <p className="font-medium">{selectedPartner.name}</p>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-muted-foreground">النوع</Label>
                                <div>{getTypeBadge(selectedPartner.type)}</div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

import { Textarea } from "@/components/ui/textarea";

function PartnerForm({ form, setForm, uploading, onImageUpload }: any) {
    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label>اسم الشريك *</Label>
                <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="مثال: شركة ABC"
                />
            </div>
            <div className="space-y-2">
                <Label>الوصف *</Label>
                <Textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="نبذة مختصرة عن الشريك..."
                />
            </div>
            <div className="space-y-2">
                <Label>النوع *</Label>
                <Select value={form.type} onValueChange={(value) => setForm({ ...form, type: value })}>
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="success">شريك نجاح</SelectItem>
                        <SelectItem value="charity">شريك خيري</SelectItem>
                        <SelectItem value="supporter">داعم</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label>الشعار *</Label>
                {form.image && (
                    <img src={form.image} alt="Preview" className="w-full h-24 object-contain rounded-lg bg-gray-50 mb-2" />
                )}
                <div className="flex items-center gap-2">
                    <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => onImageUpload(e, form, setForm)}
                        disabled={uploading}
                    />
                    {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                    المقاس المقترح: 200x200 بكسل (مربع). سيتم ضغط الصورة تلقائياً.
                </p>
            </div>
        </div>
    );
}
