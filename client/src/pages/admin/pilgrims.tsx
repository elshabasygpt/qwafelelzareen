import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Pencil, Loader2, Users, CheckCircle, Clock, XCircle, Eye, History } from "lucide-react";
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
import { formatDate } from "@/utils/formatDate";

interface Pilgrim {
    id: number;
    delegateId: number;
    fullName: string;
    nationalId: string;
    passportNumber?: string;
    nationality: string;
    phone: string;
    email?: string;
    gender: string;
    birthDate?: string;
    packageType: string;
    packagePrice: number;
    departureCity: string;
    travelDate: string;
    returnDate?: string;
    hotelName?: string;
    roomType?: string;
    status: string;
    statusReason?: string;
    notes?: string;
    createdAt: string;
    delegate?: any;
    statusLogs?: any[];
}

interface Delegate {
    id: number;
    fullName: string;
}

async function fetchPilgrims(delegateId?: string, status?: string): Promise<Pilgrim[]> {
    const params = new URLSearchParams();
    if (delegateId) params.append('delegateId', delegateId);
    if (status) params.append('status', status);

    const res = await fetch(`/api/admin/pilgrims?${params}`, { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب المعتمرين");
    return res.json();
}

async function fetchDelegates(): Promise<Delegate[]> {
    const res = await fetch("/api/admin/delegates", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب المناديب");
    return res.json();
}

async function fetchPilgrimDetails(id: number): Promise<Pilgrim> {
    const res = await fetch(`/api/admin/pilgrims/${id}`, { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب تفاصيل المعتمر");
    return res.json();
}

async function updatePilgrim(id: number, data: any): Promise<Pilgrim> {
    const res = await fetch(`/api/admin/pilgrims/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "فشل في تحديث المعتمر");
    }
    return res.json();
}

async function deletePilgrim(id: number): Promise<void> {
    const res = await fetch(`/api/admin/pilgrims/${id}`, {
        method: "DELETE",
        credentials: "include",
    });
    if (!res.ok) throw new Error("فشل في حذف المعتمر");
}

export default function PilgrimsPage() {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const [filterDelegateId, setFilterDelegateId] = useState<string>("");
    const [filterStatus, setFilterStatus] = useState<string>("");

    const [editingPilgrim, setEditingPilgrim] = useState<Pilgrim | null>(null);
    const [viewingPilgrim, setViewingPilgrim] = useState<Pilgrim | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Pilgrim | null>(null);
    const [statusChangeData, setStatusChangeData] = useState({ status: "", statusReason: "" });

    const { data: pilgrims = [], isLoading } = useQuery<Pilgrim[]>({
        queryKey: ['pilgrims', filterDelegateId, filterStatus],
        queryFn: () => fetchPilgrims(filterDelegateId, filterStatus),
    });

    const { data: delegates = [] } = useQuery<Delegate[]>({
        queryKey: ['delegates'],
        queryFn: fetchDelegates,
    });

    const { data: pilgrimDetails, isLoading: isLoadingDetails } = useQuery({
        queryKey: ['pilgrim-details', viewingPilgrim?.id],
        queryFn: () => fetchPilgrimDetails(viewingPilgrim!.id),
        enabled: !!viewingPilgrim,
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => updatePilgrim(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pilgrims'] });
            queryClient.invalidateQueries({ queryKey: ['pilgrim-details'] });
            toast({ title: "تم تحديث المعتمر بنجاح" });
            setEditingPilgrim(null);
        },
        onError: (err: any) => toast({ title: "خطأ", description: err.message, variant: "destructive" })
    });

    const deleteMutation = useMutation({
        mutationFn: deletePilgrim,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pilgrims'] });
            toast({ title: "تم حذف المعتمر بنجاح" });
            setDeleteTarget(null);
        },
        onError: (err: any) => toast({ title: "خطأ", description: err.message, variant: "destructive" })
    });

    const handleStatusChange = () => {
        if (!editingPilgrim) return;

        if ((statusChangeData.status === 'cancelled' || statusChangeData.status === 'pending') && !statusChangeData.statusReason) {
            toast({ title: "يرجى إدخال سبب الإلغاء أو التعليق", variant: "destructive" });
            return;
        }

        updateMutation.mutate({
            id: editingPilgrim.id,
            data: statusChangeData
        });
    };

    const openStatusDialog = (pilgrim: Pilgrim) => {
        setEditingPilgrim(pilgrim);
        setStatusChangeData({ status: pilgrim.status, statusReason: pilgrim.statusReason || "" });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'confirmed':
                return <Badge className="bg-green-100 text-green-800 gap-1"><CheckCircle className="h-3 w-3" /> مؤكد</Badge>;
            case 'pending':
                return <Badge className="bg-yellow-100 text-yellow-800 gap-1"><Clock className="h-3 w-3" /> معلق</Badge>;
            case 'cancelled':
                return <Badge className="bg-red-100 text-red-800 gap-1"><XCircle className="h-3 w-3" /> ملغي</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    const getPackageLabel = (type: string) => {
        switch (type) {
            case 'economy': return 'اقتصادي';
            case 'standard': return 'عادي';
            case 'vip': return 'VIP';
            default: return type;
        }
    };

    // Stats
    const confirmedCount = pilgrims.filter(p => p.status === 'confirmed').length;
    const pendingCount = pilgrims.filter(p => p.status === 'pending').length;
    const cancelledCount = pilgrims.filter(p => p.status === 'cancelled').length;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">إدارة المعتمرين</h1>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">إجمالي المعتمرين</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pilgrims.length}</div>
                    </CardContent>
                </Card>
                <Card className="border-green-200">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">مؤكد</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{confirmedCount}</div>
                    </CardContent>
                </Card>
                <Card className="border-yellow-200">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">معلق</CardTitle>
                        <Clock className="h-4 w-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
                    </CardContent>
                </Card>
                <Card className="border-red-200">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">ملغي</CardTitle>
                        <XCircle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{cancelledCount}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex gap-4 flex-wrap">
                        <div className="w-48">
                            <Label className="text-sm">المندوب</Label>
                            <Select value={filterDelegateId || "all"} onValueChange={v => setFilterDelegateId(v === "all" ? "" : v)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="الكل" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    {delegates.map(d => (
                                        <SelectItem key={d.id} value={d.id.toString()}>{d.fullName}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="w-48">
                            <Label className="text-sm">الحالة</Label>
                            <Select value={filterStatus || "all"} onValueChange={v => setFilterStatus(v === "all" ? "" : v)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="الكل" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="confirmed">مؤكد</SelectItem>
                                    <SelectItem value="pending">معلق</SelectItem>
                                    <SelectItem value="cancelled">ملغي</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-end">
                            <Button variant="outline" onClick={() => { setFilterDelegateId(""); setFilterStatus(""); }}>
                                إعادة تعيين
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right">الاسم</TableHead>
                                <TableHead className="text-right">رقم الهوية</TableHead>
                                <TableHead className="text-right">الجوال</TableHead>
                                <TableHead className="text-right">المندوب</TableHead>
                                <TableHead className="text-right">الباقة</TableHead>
                                <TableHead className="text-right">السعر</TableHead>
                                <TableHead className="text-right">تاريخ السفر</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">الإجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading && (
                                <TableRow>
                                    <TableCell colSpan={9} className="text-center py-8">
                                        <Loader2 className="animate-spin mx-auto" />
                                    </TableCell>
                                </TableRow>
                            )}
                            {pilgrims.map((pilgrim) => (
                                <TableRow key={pilgrim.id}>
                                    <TableCell className="font-medium">{pilgrim.fullName}</TableCell>
                                    <TableCell dir="ltr">{pilgrim.nationalId}</TableCell>
                                    <TableCell dir="ltr">{pilgrim.phone}</TableCell>
                                    <TableCell>
                                        {delegates.find(d => d.id === pilgrim.delegateId)?.fullName || '-'}
                                    </TableCell>
                                    <TableCell>{getPackageLabel(pilgrim.packageType)}</TableCell>
                                    <TableCell>{pilgrim.packagePrice.toFixed(2)} ر.س</TableCell>
                                    <TableCell>{formatDate(pilgrim.travelDate)}</TableCell>
                                    <TableCell>{getStatusBadge(pilgrim.status)}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setViewingPilgrim(pilgrim)}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => openStatusDialog(pilgrim)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                onClick={() => setDeleteTarget(pilgrim)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {!isLoading && pilgrims.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                                        لا يوجد معتمرين
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Status Change Dialog */}
            <Dialog open={!!editingPilgrim} onOpenChange={(open) => !open && setEditingPilgrim(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>تغيير حالة المعتمر</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>الاسم</Label>
                            <p className="font-medium">{editingPilgrim?.fullName}</p>
                        </div>
                        <div className="space-y-2">
                            <Label>الحالة الجديدة</Label>
                            <Select
                                value={statusChangeData.status}
                                onValueChange={val => setStatusChangeData({ ...statusChangeData, status: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="confirmed">مؤكد</SelectItem>
                                    <SelectItem value="pending">معلق</SelectItem>
                                    <SelectItem value="cancelled">ملغي</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {(statusChangeData.status === 'cancelled' || statusChangeData.status === 'pending') && (
                            <div className="space-y-2">
                                <Label>السبب (إلزامي)</Label>
                                <Textarea
                                    value={statusChangeData.statusReason}
                                    onChange={e => setStatusChangeData({ ...statusChangeData, statusReason: e.target.value })}
                                    placeholder="أدخل سبب الإلغاء أو التعليق..."
                                />
                            </div>
                        )}
                        <Button
                            onClick={handleStatusChange}
                            className="w-full"
                            disabled={updateMutation.isPending}
                        >
                            {updateMutation.isPending ? <Loader2 className="animate-spin" /> : "حفظ التغييرات"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* View Details Dialog */}
            <Dialog open={!!viewingPilgrim} onOpenChange={(open) => !open && setViewingPilgrim(null)}>
                <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>تفاصيل المعتمر</DialogTitle>
                    </DialogHeader>
                    {isLoadingDetails ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="animate-spin" />
                        </div>
                    ) : pilgrimDetails && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div>
                                    <Label className="text-muted-foreground">الاسم</Label>
                                    <p className="font-medium">{pilgrimDetails.fullName}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">رقم الهوية</Label>
                                    <p className="font-medium" dir="ltr">{pilgrimDetails.nationalId}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">الجوال</Label>
                                    <p className="font-medium" dir="ltr">{pilgrimDetails.phone}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">الجنسية</Label>
                                    <p className="font-medium">{pilgrimDetails.nationality}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">الجنس</Label>
                                    <p className="font-medium">{pilgrimDetails.gender === 'male' ? 'ذكر' : 'أنثى'}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">المندوب</Label>
                                    <p className="font-medium">{pilgrimDetails.delegate?.fullName || '-'}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">الباقة</Label>
                                    <p className="font-medium">{getPackageLabel(pilgrimDetails.packageType)}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">السعر</Label>
                                    <p className="font-medium">{pilgrimDetails.packagePrice.toFixed(2)} ر.س</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">مدينة الانطلاق</Label>
                                    <p className="font-medium">{pilgrimDetails.departureCity}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">تاريخ السفر</Label>
                                    <p className="font-medium">{formatDate(pilgrimDetails.travelDate)}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">الحالة</Label>
                                    <p>{getStatusBadge(pilgrimDetails.status)}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">تاريخ التسجيل</Label>
                                    <p className="font-medium">{formatDate(pilgrimDetails.createdAt)}</p>
                                </div>
                            </div>

                            {pilgrimDetails.statusReason && (
                                <div className="bg-yellow-50 p-4 rounded-lg">
                                    <Label className="text-muted-foreground">سبب الحالة</Label>
                                    <p className="font-medium">{pilgrimDetails.statusReason}</p>
                                </div>
                            )}

                            {pilgrimDetails.notes && (
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <Label className="text-muted-foreground">ملاحظات</Label>
                                    <p className="font-medium">{pilgrimDetails.notes}</p>
                                </div>
                            )}

                            {/* Status History */}
                            {pilgrimDetails.statusLogs && pilgrimDetails.statusLogs.length > 0 && (
                                <div className="border-t pt-4">
                                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                                        <History className="h-4 w-4" />
                                        سجل تغييرات الحالة
                                    </h3>
                                    <div className="space-y-3">
                                        {pilgrimDetails.statusLogs.map((log: any, index: number) => (
                                            <div key={index} className="bg-gray-50 p-3 rounded-lg flex justify-between items-start">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        {getStatusBadge(log.oldStatus)}
                                                        <span className="text-muted-foreground">→</span>
                                                        {getStatusBadge(log.newStatus)}
                                                    </div>
                                                    {log.reason && (
                                                        <p className="text-sm text-muted-foreground mt-1">السبب: {log.reason}</p>
                                                    )}
                                                </div>
                                                <span className="text-xs text-muted-foreground">
                                                    {formatDate(log.createdAt)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                        <AlertDialogDescription>
                            سيتم حذف المعتمر "{deleteTarget?.fullName}" وجميع بياناته نهائياً.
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
        </div>
    );
}
