import { useState } from "react";
import { compressImage } from "@/lib/image-compression";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2, Upload, Loader2 } from "lucide-react";

export default function AdminHeroSections() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [uploading, setUploading] = useState(false);
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: heroSections, isLoading } = useQuery({
        queryKey: ["heroSections"],
        queryFn: () => api.heroSections.getAll(),
    });

    const createMutation = useMutation({
        mutationFn: api.heroSections.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["heroSections"] });
            setIsDialogOpen(false);
            setEditingItem(null);
            toast({ title: "تم إضافة المحتوى بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "حدث خطأ أثناء الإضافة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => api.heroSections.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["heroSections"] });
            setIsDialogOpen(false);
            setEditingItem(null);
            toast({ title: "تم تحديث المحتوى بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "حدث خطأ أثناء التحديث",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: api.heroSections.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["heroSections"] });
            toast({ title: "تم حذف المحتوى بنجاح" });
        },
    });

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const compressedFile = await compressImage(file);
            const { url } = await api.upload(compressedFile);
            const input = document.getElementById("backgroundImage") as HTMLInputElement;
            if (input) {
                input.value = url;
            }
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

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        const data = {
            page: formData.get("page") as string,
            title: formData.get("title") as string,
            subtitle: formData.get("subtitle") as string,
            backgroundImage: (formData.get("backgroundImage") as string) || undefined,
            primaryButtonText: (formData.get("primaryButtonText") as string) || undefined,
            primaryButtonLink: (formData.get("primaryButtonLink") as string) || undefined,
            secondaryButtonText: (formData.get("secondaryButtonText") as string) || undefined,
            secondaryButtonLink: (formData.get("secondaryButtonLink") as string) || undefined,
            isActive: formData.get("isActive") === "on" ? 1 : 0,
            order: parseInt(formData.get("order") as string) || 0,
        };

        if (editingItem) {
            updateMutation.mutate({ id: editingItem.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold font-serif text-primary">إدارة محتوى الصفحة الرئيسية</h1>
                <Dialog
                    open={isDialogOpen}
                    onOpenChange={(open) => {
                        setIsDialogOpen(open);
                        if (!open) setEditingItem(null);
                    }}
                >
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" />
                            إضافة محتوى جديد
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>
                                {editingItem ? "تعديل المحتوى" : "إضافة محتوى جديد"}
                            </DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="page">الصفحة</Label>
                                    <Select name="page" defaultValue={editingItem?.page || "home"}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر الصفحة" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="home">الصفحة الرئيسية</SelectItem>
                                            <SelectItem value="trips">الرحلات</SelectItem>
                                            <SelectItem value="hotels">الفنادق</SelectItem>
                                            <SelectItem value="fleet">الأسطول</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="order">الترتيب</Label>
                                    <Input
                                        id="order"
                                        name="order"
                                        type="number"
                                        defaultValue={editingItem?.order || 0}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="title">العنوان الرئيسي</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    defaultValue={editingItem?.title}
                                    required
                                    placeholder="مؤسسة قوافل الزائرين"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="subtitle">النص الوصفي</Label>
                                <Textarea
                                    id="subtitle"
                                    name="subtitle"
                                    defaultValue={editingItem?.subtitle}
                                    required
                                    placeholder="رحلتك إلى بيت الله الحرام تبدأ من هنا..."
                                    rows={3}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="backgroundImage">صورة الخلفية</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="backgroundImage"
                                        name="backgroundImage"
                                        defaultValue={editingItem?.backgroundImage}
                                        className="ltr"
                                        placeholder="https://..."
                                    />
                                    <div className="relative">
                                        <input
                                            type="file"
                                            id="file-upload"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={handleFileUpload}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="shrink-0"
                                            disabled={uploading}
                                            onClick={() => document.getElementById('file-upload')?.click()}
                                        >
                                            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </div>
                                <p className="text-xs text-blue-600 mt-1 font-medium">
                                    💡 المقاس المقترح: 1920x1080 بكسل (Full HD). سيتم ضغط الصورة تلقائياً.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="primaryButtonText">نص الزر الأول</Label>
                                    <Input
                                        id="primaryButtonText"
                                        name="primaryButtonText"
                                        defaultValue={editingItem?.primaryButtonText}
                                        placeholder="استعرض الرحلات"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="primaryButtonLink">رابط الزر الأول</Label>
                                    <Input
                                        id="primaryButtonLink"
                                        name="primaryButtonLink"
                                        defaultValue={editingItem?.primaryButtonLink}
                                        placeholder="/trips"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="secondaryButtonText">نص الزر الثاني</Label>
                                    <Input
                                        id="secondaryButtonText"
                                        name="secondaryButtonText"
                                        defaultValue={editingItem?.secondaryButtonText}
                                        placeholder="خدماتنا"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="secondaryButtonLink">رابط الزر الثاني</Label>
                                    <Input
                                        id="secondaryButtonLink"
                                        name="secondaryButtonLink"
                                        defaultValue={editingItem?.secondaryButtonLink}
                                        placeholder="#services"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center space-x-2 space-x-reverse">
                                <Switch
                                    id="isActive"
                                    name="isActive"
                                    defaultChecked={editingItem?.isActive === 1 || !editingItem}
                                />
                                <Label htmlFor="isActive">نشط</Label>
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={createMutation.isPending || updateMutation.isPending || uploading}
                            >
                                {createMutation.isPending || updateMutation.isPending
                                    ? "جاري الحفظ..."
                                    : (editingItem ? "حفظ التعديلات" : "إضافة المحتوى")
                                }
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>محتوى الصفحات</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>الصفحة</TableHead>
                                    <TableHead>العنوان</TableHead>
                                    <TableHead>النص</TableHead>
                                    <TableHead>الحالة</TableHead>
                                    <TableHead>الترتيب</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {heroSections?.map((item: any) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">{item.page}</TableCell>
                                        <TableCell>{item.title}</TableCell>
                                        <TableCell className="max-w-xs truncate">{item.subtitle}</TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded text-xs ${item.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                {item.isActive ? 'نشط' : 'غير نشط'}
                                            </span>
                                        </TableCell>
                                        <TableCell>{item.order}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => {
                                                        setEditingItem(item);
                                                        setIsDialogOpen(true);
                                                    }}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>

                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="destructive" size="sm">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                سيتم حذف هذا المحتوى نهائياً.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => deleteMutation.mutate(item.id)}
                                                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                            >
                                                                {deleteMutation.isPending ? "جاري الحذف..." : "حذف"}
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {!isLoading && heroSections?.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            لا يوجد محتوى بعد
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
