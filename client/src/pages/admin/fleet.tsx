import { useState } from "react";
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
import { Separator } from "@/components/ui/separator";
import {
    Bus,
    Loader2,
    Eye,
    PlusCircle,
    Pencil,
    Trash2,
    Upload,
    X,
    Building2,
    UserCircle,
    Image as ImageIcon,
    Video,
} from "lucide-react";

export default function AdminFleet() {
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
    const [editVehicle, setEditVehicle] = useState<any>(null);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [uploading, setUploading] = useState(false);

    const { toast } = useToast();
    const queryClient = useQueryClient();

    const [vehicleForm, setVehicleForm] = useState<{
        name: string;
        type: "company" | "private";
        description: string;
        images: string[];
        videoUrl: string;
        features: string[];
        newFeature: string;
    }>({
        name: "",
        type: "company",
        description: "",
        images: [] as string[],
        videoUrl: "",
        features: [] as string[],
        newFeature: "",
    });

    const { data: fleet, isLoading } = useQuery({
        queryKey: ['fleet'],
        queryFn: api.fleet.getAll,
    });

    const createVehicleMutation = useMutation({
        mutationFn: api.fleet.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['fleet'] });
            toast({ title: "تمت إضافة المركبة بنجاح" });
            setShowAddDialog(false);
            resetForm();
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في إضافة المركبة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updateVehicleMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => api.fleet.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['fleet'] });
            toast({ title: "تم تحديث المركبة بنجاح" });
            setEditVehicle(null);
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في تحديث المركبة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deleteVehicleMutation = useMutation({
        mutationFn: api.fleet.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['fleet'] });
            toast({ title: "تم حذف المركبة بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في حذف المركبة",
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
            setForm({
                ...form,
                images: [...form.images, result.url]
            });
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

    const removeImage = (index: number, form: any, setForm: any) => {
        setForm({
            ...form,
            images: form.images.filter((_: any, i: number) => i !== index)
        });
    };

    const addFeature = (form: any, setForm: any) => {
        if (!form.newFeature.trim()) return;
        setForm({
            ...form,
            features: [...form.features, form.newFeature.trim()],
            newFeature: ""
        });
    };

    const removeFeature = (index: number, form: any, setForm: any) => {
        setForm({
            ...form,
            features: form.features.filter((_: any, i: number) => i !== index)
        });
    };

    const handleSubmit = () => {
        if (!vehicleForm.name || vehicleForm.images.length === 0) {
            toast({
                title: "بيانات ناقصة",
                description: "يرجى ملء جميع الحقول المطلوبة ورفع صورة واحدة على الأقل",
                variant: "destructive",
            });
            return;
        }

        createVehicleMutation.mutate(vehicleForm);
    };

    const handleUpdate = () => {
        if (!editVehicle) return;
        updateVehicleMutation.mutate({
            id: editVehicle.id,
            data: editVehicle,
        });
    };

    const resetForm = () => {
        setVehicleForm({
            name: "",
            type: "company",
            description: "",
            images: [],
            videoUrl: "",
            features: [],
            newFeature: "",
        });
    };

    const filteredFleet = fleet?.filter((vehicle: any) => {
        const matchesType = typeFilter === "all" || vehicle.type === typeFilter;
        const matchesSearch =
            searchTerm === "" ||
            vehicle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            vehicle.description.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesType && matchesSearch;
    });

    const getTypeBadge = (type: string) => {
        if (type === "company") {
            return <Badge className="bg-blue-100 text-blue-800"><Building2 className="h-3 w-3 ml-1" />شركة</Badge>;
        }
        return <Badge className="bg-purple-100 text-purple-800"><UserCircle className="h-3 w-3 ml-1" />خاص</Badge>;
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
                    <h1 className="text-3xl font-bold font-serif text-primary">إدارة الأسطول</h1>
                    <p className="text-muted-foreground mt-1">
                        إجمالي المركبات: {fleet?.length || 0}
                    </p>
                </div>
                <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                    <PlusCircle className="h-4 w-4" />
                    إضافة مركبة
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <Label>البحث</Label>
                            <Input
                                placeholder="ابحث بالاسم أو الوصف..."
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
                                    <SelectItem value="company">شركة</SelectItem>
                                    <SelectItem value="private">خاص</SelectItem>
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

            {/* Fleet Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bus className="h-5 w-5" />
                        قائمة الأسطول
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredFleet && filteredFleet.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>#</TableHead>
                                    <TableHead>الاسم</TableHead>
                                    <TableHead>النوع</TableHead>
                                    <TableHead>الوصف</TableHead>
                                    <TableHead>الميزات</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredFleet.map((vehicle: any) => (
                                    <TableRow key={vehicle.id}>
                                        <TableCell className="font-medium">#{vehicle.id}</TableCell>
                                        <TableCell className="font-medium">{vehicle.name}</TableCell>
                                        <TableCell>{getTypeBadge(vehicle.type)}</TableCell>
                                        <TableCell className="max-w-xs truncate">{vehicle.description}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{vehicle.features?.length || 0} ميزة</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setSelectedVehicle(vehicle)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setEditVehicle({ ...vehicle, newFeature: "" })}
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
                                                                سيتم حذف "{vehicle.name}" نهائياً ولا يمكن التراجع عن هذا الإجراء.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => deleteVehicleMutation.mutate(vehicle.id)}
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
                            <Bus className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">لا توجد مركبات</p>
                            <p className="text-sm">لم يتم إضافة أي مركبات بعد</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Vehicle Dialog */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>إضافة مركبة جديدة</DialogTitle>
                    </DialogHeader>
                    <VehicleForm
                        form={vehicleForm}
                        setForm={setVehicleForm}
                        uploading={uploading}
                        onImageUpload={handleImageUpload}
                        removeImage={removeImage}
                        addFeature={addFeature}
                        removeFeature={removeFeature}
                    />
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                            إلغاء
                        </Button>
                        <Button onClick={handleSubmit} disabled={createVehicleMutation.isPending}>
                            {createVehicleMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            حفظ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Vehicle Dialog */}
            <Dialog open={!!editVehicle} onOpenChange={() => setEditVehicle(null)}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>تعديل المركبة</DialogTitle>
                    </DialogHeader>
                    {editVehicle && (
                        <VehicleForm
                            form={editVehicle}
                            setForm={setEditVehicle}
                            uploading={uploading}
                            onImageUpload={handleImageUpload}
                            removeImage={removeImage}
                            addFeature={addFeature}
                            removeFeature={removeFeature}
                        />
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditVehicle(null)}>
                            إلغاء
                        </Button>
                        <Button onClick={handleUpdate} disabled={updateVehicleMutation.isPending}>
                            {updateVehicleMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            تحديث
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Vehicle Dialog */}
            <Dialog open={!!selectedVehicle} onOpenChange={() => setSelectedVehicle(null)}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>تفاصيل المركبة</DialogTitle>
                    </DialogHeader>
                    {selectedVehicle && (
                        <div className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">الاسم</Label>
                                    <p className="font-medium">{selectedVehicle.name}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">النوع</Label>
                                    <div>{getTypeBadge(selectedVehicle.type)}</div>
                                </div>
                            </div>
                            {selectedVehicle.description && (
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">الوصف</Label>
                                    <p className="text-sm bg-muted p-3 rounded-md">{selectedVehicle.description}</p>
                                </div>
                            )}
                            {selectedVehicle.features && selectedVehicle.features.length > 0 && (
                                <div className="space-y-2">
                                    <Label className="text-muted-foreground">الميزات</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedVehicle.features.map((feature: string, index: number) => (
                                            <Badge key={index} variant="secondary">{feature}</Badge>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {selectedVehicle.images && selectedVehicle.images.length > 0 && (
                                <div className="space-y-2">
                                    <Label className="text-muted-foreground">الصور</Label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {selectedVehicle.images.map((img: string, index: number) => (
                                            <img
                                                key={index}
                                                src={img}
                                                alt={`${selectedVehicle.name} ${index + 1}`}
                                                className="w-full h-32 object-cover rounded-lg"
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                            {selectedVehicle.videoUrl && (
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">رابط الفيديو</Label>
                                    <a
                                        href={selectedVehicle.videoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary hover:underline block"
                                    >
                                        {selectedVehicle.videoUrl}
                                    </a>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

// Vehicle Form Component
function VehicleForm({ form, setForm, uploading, onImageUpload, removeImage, addFeature, removeFeature }: any) {
    return (
        <div className="space-y-6">
            {/* Basic Info */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">معلومات أساسية</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>اسم المركبة *</Label>
                            <Input
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                placeholder="مثال: حافلة VIP"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>النوع *</Label>
                            <Select value={form.type} onValueChange={(value) => setForm({ ...form, type: value })}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="company">شركة</SelectItem>
                                    <SelectItem value="private">خاص</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>الوصف</Label>
                        <Textarea
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="وصف المركبة..."
                            rows={3}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Features */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">الميزات</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex gap-2">
                        <Input
                            value={form.newFeature}
                            onChange={(e) => setForm({ ...form, newFeature: e.target.value })}
                            placeholder="أضف ميزة..."
                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature(form, setForm))}
                        />
                        <Button type="button" onClick={() => addFeature(form, setForm)}>
                            إضافة
                        </Button>
                    </div>
                    {form.features && form.features.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {form.features.map((feature: string, index: number) => (
                                <Badge key={index} variant="secondary" className="gap-1">
                                    {feature}
                                    <X
                                        className="h-3 w-3 cursor-pointer"
                                        onClick={() => removeFeature(index, form, setForm)}
                                    />
                                </Badge>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Images */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <ImageIcon className="h-4 w-4" />
                        الصور *
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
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
                        المقاس المقترح: 800x600 بكسل. سيتم ضغط الصورة تلقائياً.
                    </p>
                    {form.images && form.images.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {form.images.map((img: string, index: number) => (
                                <div key={index} className="relative group">
                                    <img src={img} alt={`Image ${index + 1}`} className="w-full h-32 object-cover rounded-lg" />
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => removeImage(index, form, setForm)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Video */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Video className="h-4 w-4" />
                        رابط الفيديو
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Input
                        value={form.videoUrl}
                        onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                        placeholder="https://www.youtube.com/watch?v=..."
                        dir="ltr"
                        className="text-left"
                    />
                </CardContent>
            </Card>
        </div>
    );
}
