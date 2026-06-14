import { useState, useEffect } from "react";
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
import { Plus, Pencil, Trash2, Star, Image as ImageIcon, Loader2, X } from "lucide-react";
import { compressImage } from "@/lib/image-compression";

export default function AdminHotels() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingHotel, setEditingHotel] = useState<any>(null);
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const [uploading, setUploading] = useState(false);
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: hotels, isLoading } = useQuery({
        queryKey: ["hotels"],
        queryFn: api.hotels.getAll,
    });

    // Reset or populate images when dialog opens/closes or editingHotel changes
    useEffect(() => {
        if (isDialogOpen && editingHotel) {
            setImageUrls(editingHotel.images || []);
        } else if (!isDialogOpen) {
            setImageUrls([]);
        }
    }, [isDialogOpen, editingHotel]);

    const createMutation = useMutation({
        mutationFn: api.hotels.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["hotels"] });
            setIsDialogOpen(false);
            setEditingHotel(null);
            setImageUrls([]);
            toast({ title: "تم إضافة الفندق بنجاح" });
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
        mutationFn: ({ id, data }: { id: number; data: any }) =>
            api.hotels.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["hotels"] });
            setIsDialogOpen(false);
            setEditingHotel(null);
            setImageUrls([]);
            toast({ title: "تم تحديث الفندق بنجاح" });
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
        mutationFn: api.hotels.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["hotels"] });
            toast({ title: "تم حذف الفندق بنجاح" });
        },
    });

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        try {
            const newUrls: string[] = [];
            for (let i = 0; i < files.length; i++) {
                const compressedFile = await compressImage(files[i]);
                const result = await api.upload(compressedFile);
                newUrls.push(result.url);
            }
            setImageUrls((prev) => [...prev, ...newUrls]);
            toast({ title: "تم رفع الصور بنجاح" });
        } catch (error: any) {
            toast({
                title: "خطأ في رفع الصور",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setUploading(false);
            // Reset input so validation logic doesn't complain or allow same file re-upload if needed?
            // Actually usually good to reset to allow re-selecting same file if deleted.
            e.target.value = '';
        }
    };

    const removeImage = (indexToRemove: number) => {
        setImageUrls((prev) => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        const features = (formData.get("features") as string)
            .split("\n")
            .map((f) => f.trim())
            .filter(Boolean);

        const data = {
            name: formData.get("name") as string,
            city: formData.get("city") as string,
            description: formData.get("description") as string,
            stars: parseInt(formData.get("stars") as string),
            distanceToHaram: formData.get("distanceToHaram") as string,
            features,
            images: imageUrls,
            locationUrl: formData.get("locationUrl") as string,
        };

        if (editingHotel) {
            updateMutation.mutate({ id: editingHotel.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold font-serif text-primary">إدارة الفنادق</h1>
                <Dialog
                    open={isDialogOpen}
                    onOpenChange={(open) => {
                        setIsDialogOpen(open);
                        if (!open) setEditingHotel(null);
                    }}
                >
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" />
                            إضافة فندق جديد
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>
                                {editingHotel ? "تعديل بيانات الفندق" : "إضافة فندق جديد"}
                            </DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">اسم الفندق</Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        defaultValue={editingHotel?.name}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="city">المدينة</Label>
                                    <Input
                                        id="city"
                                        name="city"
                                        defaultValue={editingHotel?.city}
                                        placeholder="مكة المكرمة / المدينة المنورة"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="stars">عدد النجوم</Label>
                                    <Input
                                        id="stars"
                                        name="stars"
                                        type="number"
                                        min="1"
                                        max="7"
                                        defaultValue={editingHotel?.stars || 3}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="distanceToHaram">البعد عن الحرم</Label>
                                    <Input
                                        id="distanceToHaram"
                                        name="distanceToHaram"
                                        defaultValue={editingHotel?.distanceToHaram}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">الوصف</Label>
                                <Textarea
                                    id="description"
                                    name="description"
                                    defaultValue={editingHotel?.description}
                                    required
                                    className="h-24"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="features">المميزات (ميزة في كل سطر)</Label>
                                <Textarea
                                    id="features"
                                    name="features"
                                    defaultValue={editingHotel?.features?.join("\n")}
                                    className="h-32 font-mono text-sm"
                                    placeholder="- واي فاي مجاني&#10;- إطلالة على الحرم&#10;- بوفيه مفتوح"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>صور الفندق</Label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                    {imageUrls.map((url, index) => (
                                        <div key={index} className="relative group">
                                            <img
                                                src={url}
                                                alt={`Hotel image ${index + 1}`}
                                                className="w-full h-24 object-cover rounded-lg border"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ))}
                                    <label className="border-2 border-dashed rounded-lg flex items-center justify-center p-4 h-24 cursor-pointer hover:bg-muted/50 relative">
                                        <Input
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                            disabled={uploading}
                                        />
                                        {uploading ? (
                                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                        ) : (
                                            <div className="text-center">
                                                <ImageIcon className="h-6 w-6 mx-auto text-muted-foreground mb-1" />
                                                <span className="text-xs text-muted-foreground">إضافة صور</span>
                                            </div>
                                        )}
                                    </label>
                                </div>
                                <p className="text-xs text-muted-foreground">المقاس المقترح: 800x600 بكسل</p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="locationUrl">رابط الموقع (Google Maps)</Label>
                                <Input
                                    id="locationUrl"
                                    name="locationUrl"
                                    defaultValue={editingHotel?.locationUrl}
                                    className="ltr"
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={createMutation.isPending || updateMutation.isPending || uploading}
                            >
                                {createMutation.isPending || updateMutation.isPending
                                    ? "جاري الحفظ..."
                                    : (editingHotel ? "حفظ التعديلات" : "إضافة الفندق")
                                }
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>قائمة الفنادق</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>الصورة</TableHead>
                                    <TableHead>اسم الفندق</TableHead>
                                    <TableHead>المدينة</TableHead>
                                    <TableHead>النجوم</TableHead>
                                    <TableHead>البعد عن الحرم</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {hotels?.map((hotel) => (
                                    <TableRow key={hotel.id}>
                                        <TableCell>
                                            {hotel.images?.[0] ? (
                                                <img
                                                    src={hotel.images[0]}
                                                    alt={hotel.name}
                                                    className="w-16 h-10 object-cover rounded-md"
                                                />
                                            ) : (
                                                <div className="w-16 h-10 bg-muted rounded-md flex items-center justify-center">
                                                    <ImageIcon className="w-4 h-4 text-muted-foreground" />
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium">{hotel.name}</TableCell>
                                        <TableCell>{hotel.city === 'Makkah' ? 'مكة المكرمة' : hotel.city === 'Madinah' ? 'المدينة المنورة' : hotel.city}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                                                <span>{hotel.stars}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{hotel.distanceToHaram}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => {
                                                        setEditingHotel(hotel);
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
                                                            <AlertDialogTitle>هل أنت متأكد من حذف هذا الفندق؟</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                هذا الإجراء لا يمكن التراجع عنه. سيتم حذف الفندق وجميع البيانات المرتبطة به.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => deleteMutation.mutate(hotel.id)}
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
                                {!isLoading && hotels?.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            لا توجد فنادق مضافة حالياً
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
