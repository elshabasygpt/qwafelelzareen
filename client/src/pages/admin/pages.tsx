
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDate } from "@/lib/utils";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Eye, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function PagesPage() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    const [formData, setFormData] = useState({
        title: "",
        slug: "",
        content: "",
        isPublished: true
    });

    const { data: pages = [], isLoading } = useQuery<any[]>({
        queryKey: ['pages'],
        queryFn: api.pages.getAll,
    });

    const createMutation = useMutation({
        mutationFn: api.pages.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pages'] });
            toast({ title: "تم إنشاء الصفحة بنجاح" });
            setIsOpen(false);
            resetForm();
        },
        onError: () => toast({ title: "خطأ في إنشاء الصفحة", variant: "destructive" })
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => api.pages.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pages'] });
            toast({ title: "تم تحديث الصفحة بنجاح" });
            setIsOpen(false);
            resetForm();
        },
        onError: () => toast({ title: "خطأ في تحديث الصفحة", variant: "destructive" })
    });

    const deleteMutation = useMutation({
        mutationFn: api.pages.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pages'] });
            toast({ title: "تم حذف الصفحة بنجاح" });
        },
        onError: () => toast({ title: "خطأ في حذف الصفحة", variant: "destructive" })
    });

    const resetForm = () => {
        setFormData({ title: "", slug: "", content: "", isPublished: true });
        setEditingId(null);
    };

    const handleEdit = (page: any) => {
        setFormData({
            title: page.title,
            slug: page.slug,
            content: page.content,
            isPublished: Boolean(page.isPublished) // Ensure boolean
        });
        setEditingId(page.id);
        setIsOpen(true);
    };

    const handleSubmit = () => {
        // Basic validation
        if (!formData.title || !formData.slug || !formData.content) {
            toast({ title: "يرجى ملء جميع الحقول", variant: "destructive" });
            return;
        }

        // Backend expects number for isPublished? Schema says integer default 0.
        // Drizzle with sqlite-core integer usually maps to number.
        // If I send boolean, it might fail? I'll send number just in case or assume schema handles it?
        // Wait, Drizzle `integer({ mode: 'boolean' })` handles boolean. My schema: `integer("is_published")` -> number.
        // I should convert to number.

        const dataToSend = {
            ...formData,
            isPublished: formData.isPublished ? 1 : 0
        };

        if (editingId) {
            updateMutation.mutate({ id: editingId, data: dataToSend });
        } else {
            createMutation.mutate(dataToSend);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">إدارة الصفحات</h1>
                <Dialog open={isOpen} onOpenChange={open => {
                    setIsOpen(open);
                    if (!open) resetForm();
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Plus className="h-4 w-4" /> إضافة صفحة</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>{editingId ? "تعديل الصفحة" : "إضافة صفحة جديدة"}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>عنوان الصفحة</Label>
                                    <Input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="من نحن" />
                                </div>
                                <div className="space-y-2">
                                    <Label>الرابط (Slug - انجليزي)</Label>
                                    <Input value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} placeholder="about-us" className="text-left" dir="ltr" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>المحتوى (HTML)</Label>
                                <Textarea value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} className="h-48 font-mono text-xs" dir="ltr" placeholder="<p>محتوى الصفحة...</p>" />
                            </div>
                            <div className="flex items-center space-x-2 space-x-reverse">
                                <Switch checked={formData.isPublished} onCheckedChange={checked => setFormData({ ...formData, isPublished: checked })} id="published" />
                                <Label htmlFor="published">نشر الصفحة</Label>
                            </div>
                            <Button onClick={handleSubmit} className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                                {createMutation.isPending || updateMutation.isPending ? <Loader2 className="animate-spin" /> : "حفظ"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right">العنوان</TableHead>
                                <TableHead className="text-right">الرابط</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">تاريخ النشر</TableHead>
                                <TableHead className="text-right">الإجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading && <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="animate-spin mx-auto" /></TableCell></TableRow>}
                            {!isLoading && pages.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-8">لا توجد صفحات</TableCell></TableRow>}
                            {pages.map(page => (
                                <TableRow key={page.id}>
                                    <TableCell className="font-medium">{page.title}</TableCell>
                                    <TableCell className="font-mono text-xs" dir="ltr">{page.slug}</TableCell>
                                    <TableCell>
                                        <Badge variant={page.isPublished ? "default" : "secondary"}>
                                            {page.isPublished ? "منشور" : "مسودة"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{formatDate(page.createdAt)}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" asChild>
                                                <a href={`/pages/${page.slug}`} target="_blank" rel="noopener noreferrer"><Eye className="h-4 w-4" /></a>
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(page)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => {
                                                if (confirm("هل أنت متأكد من حذف هذه الصفحة؟")) deleteMutation.mutate(page.id);
                                            }}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
