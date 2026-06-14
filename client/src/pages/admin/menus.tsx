
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Loader2, ChevronRight, CornerDownRight, Eye, EyeOff } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function MenusPage() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [location, setLocation] = useState("header");
    const [isOpen, setIsOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    const [formData, setFormData] = useState({
        label: "",
        url: "",
        order: 0,
        parentId: "none" // Use string "none" for select, convert to null for API
    });

    const { data: menuItems = [], isLoading } = useQuery<any[]>({
        queryKey: ['menuItems', location],
        queryFn: () => api.menuItems.getAll(location),
    });

    const createMutation = useMutation({
        mutationFn: (data: any) => api.menuItems.create({ ...data, location }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menuItems'] });
            toast({ title: "تم إضافة العنصر بنجاح" });
            setIsOpen(false);
            resetForm();
        },
        onError: () => toast({ title: "خطأ في إضافة العنصر", variant: "destructive" })
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => api.menuItems.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menuItems'] });
            toast({ title: "تم تحديث العنصر بنجاح" });
            setIsOpen(false);
            resetForm();
        },
        onError: () => toast({ title: "خطأ في تحديث العنصر", variant: "destructive" })
    });

    const deleteMutation = useMutation({
        mutationFn: api.menuItems.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menuItems'] });
            toast({ title: "تم حذف العنصر بنجاح" });
        },
        onError: () => toast({ title: "خطأ في حذف العنصر", variant: "destructive" })
    });

    const resetForm = () => {
        setFormData({ label: "", url: "", order: 0, parentId: "none" });
        setEditingId(null);
    };

    const handleEdit = (item: any) => {
        setFormData({
            label: item.label,
            url: item.url,
            order: item.order,
            parentId: item.parentId ? item.parentId.toString() : "none"
        });
        setEditingId(item.id);
        setIsOpen(true);
    };

    const handleSubmit = () => {
        if (!formData.label || !formData.url) {
            toast({ title: "يرجى ملء الاسم والرابط", variant: "destructive" });
            return;
        }

        const dataToSend = {
            ...formData,
            parentId: formData.parentId === "none" ? null : parseInt(formData.parentId)
        };

        if (editingId) {
            // Prevent setting self as parent
            if (dataToSend.parentId === editingId) {
                toast({ title: "لا يمكن أن يكون العنصر أباً لنفسه", variant: "destructive" });
                return;
            }
            updateMutation.mutate({ id: editingId, data: dataToSend });
        } else {
            createMutation.mutate(dataToSend);
        }
    };

    // Helper to build hierarchy for display
    const buildHierarchy = (items: any[]) => {
        const roots = items.filter(i => !i.parentId).sort((a, b) => a.order - b.order);
        const childrenMap = new Map();
        items.forEach(i => {
            if (i.parentId) {
                if (!childrenMap.has(i.parentId)) childrenMap.set(i.parentId, []);
                childrenMap.get(i.parentId).push(i);
            }
        });

        const result: any[] = [];
        const process = (item: any, level: number) => {
            result.push({ ...item, level });
            const children = childrenMap.get(item.id) || [];
            children.sort((a: any, b: any) => a.order - b.order);
            children.forEach((child: any) => process(child, level + 1));
        };

        roots.forEach(root => process(root, 0));
        return result;
    };

    const displayItems = buildHierarchy(menuItems);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">إدارة القوائم</h1>
                <Dialog open={isOpen} onOpenChange={open => {
                    setIsOpen(open);
                    if (!open) resetForm();
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Plus className="h-4 w-4" /> إضافة رابط</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingId ? "تعديل الرابط" : "إضافة رابط جديد"}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>عنوان الرابط</Label>
                                <Input value={formData.label} onChange={e => setFormData({ ...formData, label: e.target.value })} placeholder="الرئيسية" />
                            </div>
                            <div className="space-y-2">
                                <Label>الرابط (URL)</Label>
                                <Input value={formData.url} onChange={e => setFormData({ ...formData, url: e.target.value })} placeholder="/" className="text-left" dir="ltr" />
                            </div>
                            <div className="space-y-2">
                                <Label>الترتيب</Label>
                                <Input type="number" value={formData.order} onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })} />
                            </div>
                            <div className="space-y-2">
                                <Label>القائمة الأب (Dropdown)</Label>
                                <Select value={formData.parentId} onValueChange={(val) => setFormData({ ...formData, parentId: val })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="بدون (عنصر رئيسي)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">بدون (عنصر رئيسي)</SelectItem>
                                        {/* Show only potential parents (items without parents or 1 level deep if we limit depth, but here we just list all valid roots/nodes except self) */}
                                        {menuItems
                                            .filter(i => i.id !== editingId) // exclude self
                                            .map(item => (
                                                <SelectItem key={item.id} value={item.id.toString()}>
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button onClick={handleSubmit} className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                                {createMutation.isPending || updateMutation.isPending ? <Loader2 className="animate-spin" /> : "حفظ"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-4">
                <Label>اختر القائمة:</Label>
                <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger className="w-[200px]">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="header">القائمة العلوية (Header)</SelectItem>
                        <SelectItem value="footer_1">تذييل 1 (Footer 1)</SelectItem>
                        <SelectItem value="footer_2">تذييل 2 (Footer 2)</SelectItem>
                        <SelectItem value="footer_3">تذييل 3 (Footer 3)</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right w-[100px]">الترتيب</TableHead>
                                <TableHead className="text-right">العنوان</TableHead>
                                <TableHead className="text-right">الرابط</TableHead>
                                <TableHead className="text-center">الحالة</TableHead>
                                <TableHead className="text-right">الإجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading && <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="animate-spin mx-auto" /></TableCell></TableRow>}
                            {!isLoading && menuItems.length === 0 && <TableRow><TableCell colSpan={4} className="text-center py-8">لا توجد روابط في هذه القائمة</TableCell></TableRow>}
                            {displayItems.map(item => (
                                <TableRow key={item.id} className={item.level > 0 ? "bg-muted/30" : ""}>
                                    <TableCell>{item.order}</TableCell>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2" style={{ paddingRight: `${item.level * 24}px` }}>
                                            {item.level > 0 && <CornerDownRight className="h-4 w-4 text-muted-foreground" />}
                                            {item.label}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-mono text-xs" dir="ltr">{item.url}</TableCell>
                                    <TableCell className="text-center">
                                        <div className="flex justify-center">
                                            <Switch
                                                checked={item.isVisible !== 0}
                                                onCheckedChange={(checked) => {
                                                    updateMutation.mutate({
                                                        id: item.id,
                                                        data: { isVisible: checked ? 1 : 0 }
                                                    });
                                                }}
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => {
                                                if (confirm("هل أنت متأكد من حذف هذا الرابط؟")) deleteMutation.mutate(item.id);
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
