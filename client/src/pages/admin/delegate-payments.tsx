import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Wallet, TrendingUp, TrendingDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/utils/formatDate";

interface Payment {
    id: number;
    delegateId: number;
    amount: number;
    type: string;
    description?: string;
    createdBy: string;
    createdAt: string;
}

interface Delegate {
    id: number;
    fullName: string;
    branch: string;
}

async function fetchPayments(): Promise<Payment[]> {
    const res = await fetch("/api/admin/delegate-payments", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب المدفوعات");
    return res.json();
}

async function fetchDelegates(): Promise<Delegate[]> {
    const res = await fetch("/api/admin/delegates", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب المناديب");
    return res.json();
}

async function createPayment(data: any) {
    const res = await fetch("/api/admin/delegate-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "فشل في تسجيل الدفعة");
    }
    return res.json();
}

export default function DelegatePaymentsPage() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [filterDelegateId, setFilterDelegateId] = useState<string>("");

    const [formData, setFormData] = useState({
        delegateId: "",
        amount: 0,
        type: "payment",
        description: ""
    });

    const { data: payments = [], isLoading } = useQuery({
        queryKey: ['delegate-payments'],
        queryFn: fetchPayments,
    });

    const { data: delegates = [] } = useQuery({
        queryKey: ['delegates'],
        queryFn: fetchDelegates,
    });

    const createMutation = useMutation({
        mutationFn: createPayment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['delegate-payments'] });
            queryClient.invalidateQueries({ queryKey: ['delegates'] });
            toast({ title: "تم تسجيل الدفعة بنجاح" });
            setIsOpen(false);
            resetForm();
        },
        onError: (err: any) => toast({ title: "خطأ", description: err.message, variant: "destructive" })
    });

    const resetForm = () => {
        setFormData({ delegateId: "", amount: 0, type: "payment", description: "" });
    };

    const handleSubmit = () => {
        if (!formData.delegateId || !formData.amount) {
            toast({ title: "يرجى تعبئة جميع الحقول المطلوبة", variant: "destructive" });
            return;
        }
        createMutation.mutate({
            ...formData,
            delegateId: parseInt(formData.delegateId),
            amount: parseFloat(formData.amount.toString())
        });
    };

    const getTypeLabel = (type: string) => {
        switch (type) {
            case 'payment': return <Badge className="bg-green-100 text-green-800">تحويل</Badge>;
            case 'commission': return <Badge className="bg-blue-100 text-blue-800">عمولة</Badge>;
            case 'deduction': return <Badge className="bg-red-100 text-red-800">خصم</Badge>;
            default: return <Badge>{type}</Badge>;
        }
    };

    const filteredPayments = filterDelegateId
        ? payments.filter(p => p.delegateId === parseInt(filterDelegateId))
        : payments;

    // Stats
    const totalPayments = filteredPayments.filter(p => p.type === 'payment').reduce((sum, p) => sum + p.amount, 0);
    const totalDeductions = filteredPayments.filter(p => p.type === 'deduction').reduce((sum, p) => sum + p.amount, 0);
    const netAmount = totalPayments - totalDeductions;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">إدارة مدفوعات المناديب</h1>
                <Dialog open={isOpen} onOpenChange={open => {
                    setIsOpen(open);
                    if (!open) resetForm();
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Plus className="h-4 w-4" /> تسجيل دفعة</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>تسجيل دفعة جديدة</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>المندوب *</Label>
                                <Select value={formData.delegateId} onValueChange={v => setFormData({ ...formData, delegateId: v })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="اختر المندوب" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {delegates.map(d => (
                                            <SelectItem key={d.id} value={d.id.toString()}>{d.fullName} - {d.branch}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>نوع العملية *</Label>
                                <Select value={formData.type} onValueChange={v => setFormData({ ...formData, type: v })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="payment">تحويل (دفع للمندوب)</SelectItem>
                                        <SelectItem value="deduction">خصم</SelectItem>
                                        <SelectItem value="commission">عمولة</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>المبلغ (ر.س) *</Label>
                                <Input
                                    type="number"
                                    value={formData.amount || ''}
                                    onChange={e => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>الوصف / الملاحظات</Label>
                                <Textarea
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="وصف العملية..."
                                />
                            </div>
                            <Button onClick={handleSubmit} className="w-full" disabled={createMutation.isPending}>
                                {createMutation.isPending ? <Loader2 className="animate-spin" /> : "تسجيل الدفعة"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-green-200">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">إجمالي التحويلات</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{totalPayments.toFixed(2)} ر.س</div>
                    </CardContent>
                </Card>
                <Card className="border-red-200">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">إجمالي الخصومات</CardTitle>
                        <TrendingDown className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{totalDeductions.toFixed(2)} ر.س</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">الصافي</CardTitle>
                        <Wallet className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{netAmount.toFixed(2)} ر.س</div>
                    </CardContent>
                </Card>
            </div>

            {/* Filter */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex gap-4 items-end">
                        <div className="w-64">
                            <Label className="text-sm">فلترة حسب المندوب</Label>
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
                        {filterDelegateId && (
                            <Button variant="outline" onClick={() => setFilterDelegateId("")}>إعادة تعيين</Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right">التاريخ</TableHead>
                                <TableHead className="text-right">المندوب</TableHead>
                                <TableHead className="text-right">النوع</TableHead>
                                <TableHead className="text-right">المبلغ</TableHead>
                                <TableHead className="text-right">الوصف</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8">
                                        <Loader2 className="animate-spin mx-auto" />
                                    </TableCell>
                                </TableRow>
                            )}
                            {filteredPayments.map((payment) => (
                                <TableRow key={payment.id}>
                                    <TableCell>{formatDate(payment.createdAt)}</TableCell>
                                    <TableCell>
                                        {delegates.find(d => d.id === payment.delegateId)?.fullName || '-'}
                                    </TableCell>
                                    <TableCell>{getTypeLabel(payment.type)}</TableCell>
                                    <TableCell className={payment.type === 'deduction' ? 'text-red-600' : 'text-green-600'}>
                                        {payment.type === 'deduction' ? '-' : ''}{payment.amount.toFixed(2)} ر.س
                                    </TableCell>
                                    <TableCell>{payment.description || '-'}</TableCell>
                                </TableRow>
                            ))}
                            {!isLoading && filteredPayments.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        لا توجد عمليات مالية
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
