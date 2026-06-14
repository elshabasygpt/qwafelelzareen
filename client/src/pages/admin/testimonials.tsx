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
import {
    MessageSquareQuote,
    Loader2,
    Eye,
    PlusCircle,
    Pencil,
    Trash2,
    ArrowUp,
    ArrowDown,
    Star,
    Upload,
} from "lucide-react";

export default function AdminTestimonials() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedTestimonial, setSelectedTestimonial] = useState<any>(null);
    const [editTestimonial, setEditTestimonial] = useState<any>(null);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [uploading, setUploading] = useState(false);

    const { toast } = useToast();
    const queryClient = useQueryClient();

    const [testimonialForm, setTestimonialForm] = useState({
        customerName: "",
        position: "",
        content: "",
        rating: 5,
        imageUrl: "",
        order: 0,
    });

    const { data: testimonials, isLoading } = useQuery({
        queryKey: ['testimonials'],
        queryFn: api.testimonials.getAll,
    });

    const createTestimonialMutation = useMutation({
        mutationFn: api.testimonials.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['testimonials'] });
            toast({ title: "تمت إضافة الشهادة بنجاح" });
            setShowAddDialog(false);
            resetForm();
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في إضافة الشهادة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updateTestimonialMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => api.testimonials.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['testimonials'] });
            toast({ title: "تم تحديث الشهادة بنجاح" });
            setEditTestimonial(null);
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في تحديث الشهادة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deleteTestimonialMutation = useMutation({
        mutationFn: api.testimonials.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['testimonials'] });
            toast({ title: "تم حذف الشهادة بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في حذف الشهادة",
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
            setForm({ ...form, imageUrl: result.url });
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
        if (!testimonialForm.customerName || !testimonialForm.content) {
            toast({
                title: "بيانات ناقصة",
                description: "يرجى ملء جميع الحقول المطلوبة",
                variant: "destructive",
            });
            return;
        }

        createTestimonialMutation.mutate({
            name: testimonialForm.customerName,
            role: testimonialForm.position,
            content: testimonialForm.content,
            rating: testimonialForm.rating,
            image: testimonialForm.imageUrl,
            order: testimonialForm.order,
        });
    };

    const handleUpdate = () => {
        if (!editTestimonial) return;
        updateTestimonialMutation.mutate({
            id: editTestimonial.id,
            data: {
                name: editTestimonial.name,
                role: editTestimonial.role,
                content: editTestimonial.content,
                rating: editTestimonial.rating,
                image: editTestimonial.image,
                order: editTestimonial.order,
            },
        });
    };

    const moveTestimonial = (id: number, direction: 'up' | 'down') => {
        const sortedTestimonials = [...(testimonials || [])].sort((a, b) => a.order - b.order);
        const index = sortedTestimonials.findIndex(t => t.id === id);

        if (direction === 'up' && index > 0) {
            const current = sortedTestimonials[index];
            const previous = sortedTestimonials[index - 1];
            updateTestimonialMutation.mutate({ id: current.id, data: { ...current, order: previous.order } });
            updateTestimonialMutation.mutate({ id: previous.id, data: { ...previous, order: current.order } });
        } else if (direction === 'down' && index < sortedTestimonials.length - 1) {
            const current = sortedTestimonials[index];
            const next = sortedTestimonials[index + 1];
            updateTestimonialMutation.mutate({ id: current.id, data: { ...current, order: next.order } });
            updateTestimonialMutation.mutate({ id: next.id, data: { ...next, order: current.order } });
        }
    };

    const resetForm = () => {
        setTestimonialForm({
            customerName: "",
            position: "",
            content: "",
            rating: 5,
            imageUrl: "",
            order: (testimonials?.length || 0) + 1,
        });
    };

    const renderStars = (rating: number) => {
        return (
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`h-4 w-4 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                    />
                ))}
            </div>
        );
    };

    const filteredTestimonials = testimonials
        ?.filter((t: any) =>
            searchTerm === "" ||
            t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.content.toLowerCase().includes(searchTerm.toLowerCase())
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
                    <h1 className="text-3xl font-bold font-serif text-primary">آراء العملاء</h1>
                    <p className="text-muted-foreground mt-1">
                        إجمالي الشهادات: {testimonials?.length || 0}
                    </p>
                </div>
                <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                    <PlusCircle className="h-4 w-4" />
                    إضافة شهادة
                </Button>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="max-w-md">
                        <Label>البحث</Label>
                        <Input
                            placeholder="ابحث بالاسم أو الشهادة..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Testimonials Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MessageSquareQuote className="h-5 w-5" />
                        قائمة الشهادات
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredTestimonials && filteredTestimonials.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-16">الترتيب</TableHead>
                                    <TableHead>الصورة</TableHead>
                                    <TableHead>الاسم</TableHead>
                                    <TableHead>المنصب</TableHead>
                                    <TableHead>التقييم</TableHead>
                                    <TableHead>الشهادة</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredTestimonials.map((testimonial: any, index: number) => (
                                    <TableRow key={testimonial.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => moveTestimonial(testimonial.id, 'up')}
                                                    disabled={index === 0}
                                                >
                                                    <ArrowUp className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => moveTestimonial(testimonial.id, 'down')}
                                                    disabled={index === filteredTestimonials.length - 1}
                                                >
                                                    <ArrowDown className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {(testimonial.image || testimonial.imageUrl) ? (
                                                <img src={testimonial.image || testimonial.imageUrl} alt={testimonial.name || testimonial.customerName} className="h-10 w-10 rounded-full object-cover" />
                                            ) : (
                                                <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                                                    <span className="text-xs">{(testimonial.name || testimonial.customerName)[0]}</span>
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium">{testimonial.name || testimonial.customerName}</TableCell>
                                        <TableCell>{(testimonial.role || testimonial.position) || "غير محدد"}</TableCell>
                                        <TableCell>{renderStars(testimonial.rating)}</TableCell>
                                        <TableCell className="max-w-md truncate">{testimonial.content || testimonial.testimonial}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setSelectedTestimonial(testimonial)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setEditTestimonial(testimonial)}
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
                                                                سيتم حذف شهادة "{testimonial.customerName}" نهائياً.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => deleteTestimonialMutation.mutate(testimonial.id)}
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
                            <MessageSquareQuote className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">لا توجد شهادات</p>
                            <p className="text-sm">لم يتم إضافة أي شهادات بعد</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Dialogs */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>إضافة شهادة جديدة</DialogTitle>
                    </DialogHeader>
                    <TestimonialForm
                        form={testimonialForm}
                        setForm={setTestimonialForm}
                        uploading={uploading}
                        onImageUpload={handleImageUpload}
                        renderStars={renderStars}
                    />
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddDialog(false)}>إلغاء</Button>
                        <Button onClick={handleSubmit} disabled={createTestimonialMutation.isPending}>
                            {createTestimonialMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            حفظ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!editTestimonial} onOpenChange={() => setEditTestimonial(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>تعديل الشهادة</DialogTitle>
                    </DialogHeader>
                    {editTestimonial && (
                        <TestimonialForm
                            form={editTestimonial}
                            setForm={setEditTestimonial}
                            uploading={uploading}
                            onImageUpload={handleImageUpload}
                            renderStars={renderStars}
                        />
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditTestimonial(null)}>إلغاء</Button>
                        <Button onClick={handleUpdate} disabled={updateTestimonialMutation.isPending}>
                            {updateTestimonialMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            تحديث
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!selectedTestimonial} onOpenChange={() => setSelectedTestimonial(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>تفاصيل الشهادة</DialogTitle>
                    </DialogHeader>
                    {selectedTestimonial && (
                        <div className="space-y-4">
                            {selectedTestimonial.imageUrl && (
                                <img
                                    src={selectedTestimonial.imageUrl}
                                    alt={selectedTestimonial.customerName}
                                    className="w-20 h-20 rounded-full object-cover mx-auto"
                                />
                            )}
                            <div className="text-center">
                                <p className="font-medium text-lg">{selectedTestimonial.customerName}</p>
                                {selectedTestimonial.position && (
                                    <p className="text-muted-foreground text-sm">{selectedTestimonial.position}</p>
                                )}
                                <div className="flex justify-center mt-2">
                                    {renderStars(selectedTestimonial.rating)}
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-muted-foreground">الشهادة</Label>
                                <p className="text-sm bg-muted p-3 rounded-md italic">
                                    "{selectedTestimonial.testimonial}"
                                </p>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

function TestimonialForm({ form, setForm, uploading, onImageUpload, renderStars }: any) {
    return (
        <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label>اسم العميل *</Label>
                    <Input
                        value={form.customerName}
                        onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                        placeholder="محمد أحمد"
                    />
                </div>
                <div className="space-y-2">
                    <Label>المنصب/الدور</Label>
                    <Input
                        value={form.position}
                        onChange={(e) => setForm({ ...form, position: e.target.value })}
                        placeholder="مدير شركة"
                    />
                </div>
            </div>
            <div className="space-y-2">
                <Label>التقييم *</Label>
                <Select value={String(form.rating)} onValueChange={(value) => setForm({ ...form, rating: parseInt(value) })}>
                    <SelectTrigger>
                        <SelectValue>
                            <div className="flex items-center gap-2">
                                {renderStars(form.rating)}
                            </div>
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {[5, 4, 3, 2, 1].map((rating) => (
                            <SelectItem key={rating} value={String(rating)}>
                                <div className="flex items-center gap-2">
                                    {renderStars(rating)}
                                </div>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label>الشهادة *</Label>
                <Textarea
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    placeholder="اكتب الشهادة هنا..."
                    rows={4}
                />
            </div>
            <div className="space-y-2">
                <Label>صورة العميل</Label>
                {form.imageUrl && (
                    <img src={form.imageUrl} alt="Preview" className="w-20 h-20 rounded-full object-cover mb-2" />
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
                    المقاس المقترح: 100x100 بكسل (مربع). سيتم ضغط الصورة تلقائياً.
                </p>
            </div>
        </div>
    );
}
