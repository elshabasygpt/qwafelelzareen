import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Pencil, Plus, Loader2, Users, TrendingUp, Wallet, Eye } from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

interface Delegate {
    id: number;
    userId: string;
    fullName: string;
    nationalId: string;
    phone: string;
    branch: string;
    commissionAmount: number;
    status: string;
    createdAt: string;
    stats?: {
        totalPilgrims: number;
        confirmedPilgrims: number;
        pendingPilgrims: number;
        cancelledPilgrims: number;
        totalCommission: number;
        totalPaid: number;
        balance: number;
    };
}

async function fetchDelegates(): Promise<Delegate[]> {
    const res = await fetch("/api/admin/delegates", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب المناديب");
    return res.json();
}

async function createDelegate(data: any): Promise<Delegate> {
    const res = await fetch("/api/admin/delegates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "فشل في إنشاء المندوب");
    }
    return res.json();
}

async function updateDelegate(id: number, data: any): Promise<Delegate> {
    const res = await fetch(`/api/admin/delegates/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "فشل في تحديث المندوب");
    }
    return res.json();
}

async function deleteDelegate(id: number): Promise<void> {
    const res = await fetch(`/api/admin/delegates/${id}`, {
        method: "DELETE",
        credentials: "include",
    });
    if (!res.ok) throw new Error("فشل في حذف المندوب");
}

async function fetchDelegateDetails(id: number): Promise<Delegate> {
    const res = await fetch(`/api/admin/delegates/${id}`, { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب تفاصيل المندوب");
    return res.json();
}

export default function DelegatesPage() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [editingDelegate, setEditingDelegate] = useState<Delegate | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Delegate | null>(null);
    const [viewingDelegate, setViewingDelegate] = useState<Delegate | null>(null);

    const [formData, setFormData] = useState({
        username: "",
        password: "",
        fullName: "",
        nationalId: "",
        phone: "",
        branch: "",
        commissionAmount: 100,
        status: "active"
    });

    const { data: delegates = [], isLoading } = useQuery<Delegate[]>({
        queryKey: ['delegates'],
        queryFn: fetchDelegates,
    });

    const createMutation = useMutation({
        mutationFn: createDelegate,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['delegates'] });
            toast({ title: "تم إنشاء المندوب بنجاح" });
            setIsOpen(false);
            resetForm();
        },
        onError: (err: any) => toast({ title: "خطأ", description: err.message, variant: "destructive" })
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => updateDelegate(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['delegates'] });
            toast({ title: "تم تحديث المندوب بنجاح" });
            setIsOpen(false);
            resetForm();
        },
        onError: (err: any) => toast({ title: "خطأ", description: err.message, variant: "destructive" })
    });

    const deleteMutation = useMutation({
        mutationFn: deleteDelegate,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['delegates'] });
            toast({ title: "تم حذف المندوب بنجاح" });
            setDeleteTarget(null);
        },
        onError: (err: any) => toast({ title: "خطأ", description: err.message, variant: "destructive" })
    });

    const { data: delegateDetails, isLoading: isLoadingDetails } = useQuery({
        queryKey: ['delegate-details', viewingDelegate?.id],
        queryFn: () => fetchDelegateDetails(viewingDelegate!.id),
        enabled: !!viewingDelegate,
    });

    const resetForm = () => {
        setFormData({
            username: "",
            password: "",
            fullName: "",
            nationalId: "",
            phone: "",
            branch: "",
            commissionAmount: 100,
            status: "active"
        });
        setEditingDelegate(null);
    };

    const handleEdit = (delegate: Delegate) => {
        setFormData({
            username: "",
            password: "",
            fullName: delegate.fullName,
            nationalId: delegate.nationalId,
            phone: delegate.phone,
            branch: delegate.branch,
            commissionAmount: delegate.commissionAmount,
            status: delegate.status
        });
        setEditingDelegate(delegate);
        setIsOpen(true);
    };

    const handleSubmit = () => {
        if (!formData.fullName || !formData.nationalId || !formData.phone || !formData.branch) {
            toast({ title: "يرجى تعبئة جميع الحقول المطلوبة", variant: "destructive" });
            return;
        }

        if (editingDelegate) {
            updateMutation.mutate({
                id: editingDelegate.id,
                data: {
                    fullName: formData.fullName,
                    nationalId: formData.nationalId,
                    phone: formData.phone,
                    branch: formData.branch,
                    commissionAmount: formData.commissionAmount,
                    status: formData.status,
                    ...(formData.password ? { password: formData.password } : {})
                }
            });
        } else {
            if (!formData.username || !formData.password) {
                toast({ title: "يرجى إدخال اسم المستخدم وكلمة المرور", variant: "destructive" });
                return;
            }
            createMutation.mutate(formData);
        }
    };

    const getStatusBadge = (status: string) => {
        return status === 'active'
            ? <Badge className="bg-green-100 text-green-800">نشط</Badge>
            : <Badge className="bg-red-100 text-red-800">غير نشط</Badge>;
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">إدارة المناديب</h1>
                <Dialog open={isOpen} onOpenChange={open => {
                    setIsOpen(open);
                    if (!open) resetForm();
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Plus className="h-4 w-4" /> مندوب جديد</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>{editingDelegate ? "تعديل المندوب" : "إضافة مندوب جديد"}</DialogTitle>
                        </DialogHeader>
                        <div className="grid grid-cols-2 gap-4 py-4">
                            {!editingDelegate && (
                                <>
                                    <div className="space-y-2">
                                        <Label>اسم المستخدم *</Label>
                                        <Input
                                            value={formData.username}
                                            onChange={e => setFormData({ ...formData, username: e.target.value })}
                                            placeholder="اسم تسجيل الدخول"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>كلمة المرور *</Label>
                                        <Input
                                            type="password"
                                            value={formData.password}
                                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                                        />
                                    </div>
                                </>
                            )}
                            {editingDelegate && (
                                <div className="col-span-2 space-y-2">
                                    <Label>كلمة المرور الجديدة (اختياري)</Label>
                                    <Input
                                        type="password"
                                        value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                        placeholder="اتركها فارغة إذا لا تريد تغييرها"
                                    />
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label>الاسم الكامل *</Label>
                                <Input
                                    value={formData.fullName}
                                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>رقم الهوية *</Label>
                                <Input
                                    value={formData.nationalId}
                                    onChange={e => setFormData({ ...formData, nationalId: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>رقم الجوال *</Label>
                                <Input
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    dir="ltr"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>فرع العمل *</Label>
                                <Input
                                    value={formData.branch}
                                    onChange={e => setFormData({ ...formData, branch: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>العمولة لكل معتمر (ر.س)</Label>
                                <Input
                                    type="number"
                                    value={formData.commissionAmount}
                                    onChange={e => setFormData({ ...formData, commissionAmount: parseFloat(e.target.value) || 0 })}
                                    min="0"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>الحالة</Label>
                                <Select value={formData.status} onValueChange={val => setFormData({ ...formData, status: val })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">نشط</SelectItem>
                                        <SelectItem value="inactive">غير نشط</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="col-span-2">
                                <Button onClick={handleSubmit} className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                                    {createMutation.isPending || updateMutation.isPending ? <Loader2 className="animate-spin" /> : "حفظ"}
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">إجمالي المناديب</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{delegates.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">المناديب النشطين</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            {delegates.filter(d => d.status === 'active').length}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right">الاسم</TableHead>
                                <TableHead className="text-right">رقم الهوية</TableHead>
                                <TableHead className="text-right">الجوال</TableHead>
                                <TableHead className="text-right">الفرع</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">الإجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8">
                                        <Loader2 className="animate-spin mx-auto" />
                                    </TableCell>
                                </TableRow>
                            )}
                            {delegates.map((delegate) => (
                                <TableRow key={delegate.id}>
                                    <TableCell className="font-medium">{delegate.fullName}</TableCell>
                                    <TableCell dir="ltr">{delegate.nationalId}</TableCell>
                                    <TableCell dir="ltr">{delegate.phone}</TableCell>
                                    <TableCell>{delegate.branch}</TableCell>
                                    <TableCell>{getStatusBadge(delegate.status)}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setViewingDelegate(delegate)}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(delegate)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                onClick={() => setDeleteTarget(delegate)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {!isLoading && delegates.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                        لا يوجد مناديب حالياً
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Delete Confirmation */}
            <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                        <AlertDialogDescription>
                            سيتم حذف المندوب "{deleteTarget?.fullName}" وجميع بياناته نهائياً.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
                        >
                            حذف
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* View Details Dialog */}
            <Dialog open={!!viewingDelegate} onOpenChange={(open) => !open && setViewingDelegate(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>تفاصيل المندوب</DialogTitle>
                    </DialogHeader>
                    {isLoadingDetails ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="animate-spin" />
                        </div>
                    ) : delegateDetails && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-muted-foreground">الاسم</Label>
                                    <p className="font-medium">{delegateDetails.fullName}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">رقم الهوية</Label>
                                    <p className="font-medium" dir="ltr">{delegateDetails.nationalId}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">الجوال</Label>
                                    <p className="font-medium" dir="ltr">{delegateDetails.phone}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">الفرع</Label>
                                    <p className="font-medium">{delegateDetails.branch}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">العمولة لكل معتمر</Label>
                                    <p className="font-medium">{delegateDetails.commissionAmount} ر.س</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">الحالة</Label>
                                    <p>{getStatusBadge(delegateDetails.status)}</p>
                                </div>
                            </div>

                            {delegateDetails.stats && (
                                <div className="border-t pt-4">
                                    <h3 className="font-semibold mb-4">الإحصائيات</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <div className="bg-blue-50 p-3 rounded-lg text-center">
                                            <p className="text-2xl font-bold text-blue-600">{delegateDetails.stats.totalPilgrims}</p>
                                            <p className="text-sm text-muted-foreground">إجمالي المعتمرين</p>
                                        </div>
                                        <div className="bg-green-50 p-3 rounded-lg text-center">
                                            <p className="text-2xl font-bold text-green-600">{delegateDetails.stats.confirmedPilgrims}</p>
                                            <p className="text-sm text-muted-foreground">مؤكد</p>
                                        </div>
                                        <div className="bg-yellow-50 p-3 rounded-lg text-center">
                                            <p className="text-2xl font-bold text-yellow-600">{delegateDetails.stats.pendingPilgrims}</p>
                                            <p className="text-sm text-muted-foreground">معلق</p>
                                        </div>
                                        <div className="bg-red-50 p-3 rounded-lg text-center">
                                            <p className="text-2xl font-bold text-red-600">{delegateDetails.stats.cancelledPilgrims}</p>
                                            <p className="text-sm text-muted-foreground">ملغي</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4 mt-4">
                                        <div className="border p-3 rounded-lg text-center">
                                            <p className="text-xl font-bold">{delegateDetails.stats.totalCommission.toFixed(2)} ر.س</p>
                                            <p className="text-sm text-muted-foreground">إجمالي العمولة</p>
                                        </div>
                                        <div className="border p-3 rounded-lg text-center">
                                            <p className="text-xl font-bold text-green-600">{delegateDetails.stats.totalPaid.toFixed(2)} ر.س</p>
                                            <p className="text-sm text-muted-foreground">المدفوع</p>
                                        </div>
                                        <div className="border p-3 rounded-lg text-center">
                                            <p className="text-xl font-bold text-orange-600">{delegateDetails.stats.balance.toFixed(2)} ر.س</p>
                                            <p className="text-sm text-muted-foreground">المتبقي</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
