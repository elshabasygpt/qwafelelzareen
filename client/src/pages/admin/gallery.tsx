
import { useState } from "react";
import { compressImage } from "@/lib/image-compression";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Plus, Pencil, Trash2, Image as ImageIcon, Video, Loader2, Upload } from "lucide-react";

export default function AdminGallery() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [uploading, setUploading] = useState(false);
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: galleryItems, isLoading, isError, error } = useQuery({
        queryKey: ["gallery"],
        queryFn: async () => {
            console.log("Fetching gallery items...");
            if (!api.gallery) {
                console.error("api.gallery is undefined");
                throw new Error("API configuration error");
            }
            return api.gallery.getAll();
        },
    });

    if (isError) {
        return (
            <div className="p-8 text-center text-red-500">
                <h2 className="text-xl font-bold">حدث خطأ في تحميل الصفحة</h2>
                <p>{error?.message}</p>
                <Button onClick={() => window.location.reload()} className="mt-4">تحديث الصفحة</Button>
            </div>
        );
    }

    const createMutation = useMutation({
        mutationFn: (data: any) => {
            if (!api.gallery) throw new Error("API configuration error");
            return api.gallery.create(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["gallery"] });
            setIsDialogOpen(false);
            setEditingItem(null);
            toast({ title: "تم إضافة العنصر بنجاح" });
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
        mutationFn: ({ id, data }: { id: number; data: any }) => {
            if (!api.gallery) throw new Error("API configuration error");
            return api.gallery.update(id, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["gallery"] });
            setIsDialogOpen(false);
            setEditingItem(null);
            toast({ title: "تم تحديث العنصر بنجاح" });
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
        mutationFn: (id: number) => {
            if (!api.gallery) throw new Error("API configuration error");
            return api.gallery.delete(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["gallery"] });
            toast({ title: "تم حذف العنصر بنجاح" });
        },
    });

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'url' | 'thumbnail') => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const compressedFile = await compressImage(file);
            const { url } = await api.upload(compressedFile);
            const input = document.getElementById(field) as HTMLInputElement;
            if (input) {
                input.value = url;
            }
            toast({ title: "تم رفع الملف بنجاح" });
        } catch (error: any) {
            toast({
                title: "خطأ في رفع الملف",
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
            title: formData.get("title") as string,
            type: formData.get("type") as string,
            url: formData.get("url") as string,
            thumbnail: (formData.get("thumbnail") as string) || undefined,
            tripName: (formData.get("tripName") as string) || undefined,
            date: (formData.get("date") as string) || undefined,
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
                <h1 className="text-3xl font-bold font-serif text-primary">إدارة المعرض</h1>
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
                            إضافة عنصر جديد
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>
                                {editingItem ? "تعديل العنصر" : "إضافة عنصر جديد"}
                            </DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">العنوان</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    defaultValue={editingItem?.title}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="type">النوع</Label>
                                <Select name="type" defaultValue={editingItem?.type || "image"}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="اختر النوع" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="image">صورة</SelectItem>
                                        <SelectItem value="video">فيديو</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="url">الرابط / الصورة</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="url"
                                        name="url"
                                        defaultValue={editingItem?.url}
                                        className="ltr"
                                        required
                                        placeholder="https://..."
                                    />
                                    <div className="relative">
                                        <input
                                            type="file"
                                            id="file-upload-url"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => handleFileUpload(e, 'url')}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="shrink-0"
                                            disabled={uploading}
                                            onClick={() => document.getElementById('file-upload-url')?.click()}
                                        >
                                            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-1">
                                    المقاس المقترح: 1200x800 بكسل. سيتم ضغط الصورة تلقائياً.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="thumbnail">الصورة المصغرة (للفيديو فقط)</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="thumbnail"
                                        name="thumbnail"
                                        defaultValue={editingItem?.thumbnail}
                                        className="ltr"
                                        placeholder="https://..."
                                    />
                                    <div className="relative">
                                        <input
                                            type="file"
                                            id="file-upload-thumbnail"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => handleFileUpload(e, 'thumbnail')}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="shrink-0"
                                            disabled={uploading}
                                            onClick={() => document.getElementById('file-upload-thumbnail')?.click()}
                                        >
                                            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-1">
                                    المقاس المقترح: 800x600 بكسل. سيتم ضغط الصورة تلقائياً.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="tripName">اسم الرحلة (اختياري)</Label>
                                <Input
                                    id="tripName"
                                    name="tripName"
                                    defaultValue={editingItem?.tripName}
                                    placeholder="رحلة مكة..."
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="date">التاريخ (اختياري)</Label>
                                <Input
                                    id="date"
                                    name="date"
                                    defaultValue={editingItem?.date}
                                    placeholder="DD/MM/YYYY"
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={createMutation.isPending || updateMutation.isPending || uploading}
                            >
                                {createMutation.isPending || updateMutation.isPending
                                    ? "جاري الحفظ..."
                                    : (editingItem ? "حفظ التعديلات" : "إضافة العنصر")
                                }
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>محتوى المعرض</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>النوع</TableHead>
                                    <TableHead>العنوان</TableHead>
                                    <TableHead>المعاينة</TableHead>
                                    <TableHead>الرحلة</TableHead>
                                    <TableHead>التاريخ</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {galleryItems?.map((item: any) => (
                                    <TableRow key={item.id}>
                                        <TableCell>
                                            {item.type === 'image' ? (
                                                <ImageIcon className="h-5 w-5 text-blue-500" />
                                            ) : (
                                                <Video className="h-5 w-5 text-red-500" />
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium">{item.title}</TableCell>
                                        <TableCell>
                                            <div className="w-16 h-10 rounded-md overflow-hidden bg-muted">
                                                <img
                                                    src={item.type === 'video' ? (item.thumbnail || item.url) : item.url}
                                                    alt={item.title}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        </TableCell>
                                        <TableCell>{item.tripName || "-"}</TableCell>
                                        <TableCell>{item.date || "-"}</TableCell>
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
                                                                سيتم حذف هذا العنصر نهائياً من المعرض.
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
                                {!isLoading && galleryItems?.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            لا توجد عناصر في المعرض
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
