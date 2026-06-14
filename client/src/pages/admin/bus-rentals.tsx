import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Edit2, Trash2, Receipt, CreditCard, AlertTriangle, FileSpreadsheet, FileText } from "lucide-react";
import { formatDate } from "@/utils/formatDate";
import { exportToExcel, exportToPDF } from "@/utils/export-utils";


interface BusData {
    id: number;
    busNumber: string;
    plateNumber: string;
}

interface TransportCompany {
    id: number;
    name: string;
}

interface BusTripData {
    id: number;
    fromLocation: string;
    toLocation: string;
    departureDate: string;
}

interface BusRentalData {
    id: number;
    busTripId: number | null;
    busId: number;
    companyId: number | null;
    contractNumber: string | null;
    rentalAmount: number;
    receivedBy: string | null;
    paymentStatus: string;
    paidAmount: number | null;
    paymentMethod: string | null;
    dueDate: string | null;
    notes: string | null;
    createdAt: string | null;
}

async function fetchRentals(): Promise<BusRentalData[]> {
    const res = await fetch("/api/bus-rentals", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب العقود");
    return res.json();
}

async function fetchBuses(): Promise<BusData[]> {
    const res = await fetch("/api/buses", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الباصات");
    return res.json();
}

async function fetchCompanies(): Promise<TransportCompany[]> {
    const res = await fetch("/api/transport-companies", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الشركات");
    return res.json();
}

async function fetchBusTrips(): Promise<BusTripData[]> {
    const res = await fetch("/api/bus-trips", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الرحلات");
    return res.json();
}

export default function BusRentals() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingRental, setEditingRental] = useState<BusRentalData | null>(null);
    const [formData, setFormData] = useState({
        busTripId: "",
        busId: "",
        companyId: "",
        contractNumber: "",
        rentalAmount: 0,
        receivedBy: "",
        paymentStatus: "unpaid",
        paidAmount: 0,
        paymentMethod: "",
        dueDate: "",
        notes: "",
    });

    const { data: rentals = [], isLoading } = useQuery({
        queryKey: ["bus-rentals"],
        queryFn: fetchRentals,
    });

    const { data: buses = [] } = useQuery({
        queryKey: ["buses"],
        queryFn: fetchBuses,
    });

    const { data: companies = [] } = useQuery({
        queryKey: ["transport-companies"],
        queryFn: fetchCompanies,
    });

    const { data: busTrips = [] } = useQuery({
        queryKey: ["bus-trips"],
        queryFn: fetchBusTrips,
    });

    const createMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch("/api/bus-rentals", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...data,
                    busId: parseInt(data.busId),
                    companyId: data.companyId ? parseInt(data.companyId) : null,
                    busTripId: data.busTripId ? parseInt(data.busTripId) : null,
                    rentalAmount: parseFloat(data.rentalAmount),
                    paidAmount: data.paidAmount ? parseFloat(data.paidAmount) : 0,
                }),
            });
            if (!res.ok) throw new Error("فشل في إنشاء العقد");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bus-rentals"] });
            toast({ title: "تم إنشاء العقد بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: any }) => {
            const res = await fetch(`/api/bus-rentals/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...data,
                    busId: parseInt(data.busId),
                    companyId: data.companyId ? parseInt(data.companyId) : null,
                    busTripId: data.busTripId ? parseInt(data.busTripId) : null,
                    rentalAmount: parseFloat(data.rentalAmount),
                    paidAmount: data.paidAmount ? parseFloat(data.paidAmount) : 0,
                }),
            });
            if (!res.ok) throw new Error("فشل في تحديث العقد");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bus-rentals"] });
            toast({ title: "تم تحديث العقد بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            const res = await fetch(`/api/bus-rentals/${id}`, {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok) throw new Error("فشل في حذف العقد");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bus-rentals"] });
            toast({ title: "تم حذف العقد بنجاح" });
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const resetForm = () => {
        setFormData({
            busTripId: "",
            busId: "",
            companyId: "",
            contractNumber: "",
            rentalAmount: 0,
            receivedBy: "",
            paymentStatus: "unpaid",
            paidAmount: 0,
            paymentMethod: "",
            dueDate: "",
            notes: "",
        });
        setEditingRental(null);
        setIsDialogOpen(false);
    };

    const handleEdit = (rental: BusRentalData) => {
        setEditingRental(rental);
        setFormData({
            busTripId: rental.busTripId?.toString() || "",
            busId: rental.busId.toString(),
            companyId: rental.companyId?.toString() || "",
            contractNumber: rental.contractNumber || "",
            rentalAmount: rental.rentalAmount,
            receivedBy: rental.receivedBy || "",
            paymentStatus: rental.paymentStatus,
            paidAmount: rental.paidAmount || 0,
            paymentMethod: rental.paymentMethod || "",
            dueDate: rental.dueDate || "",
            notes: rental.notes || "",
        });
        setIsDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingRental) {
            updateMutation.mutate({ id: editingRental.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const getPaymentStatusBadge = (status: string) => {
        switch (status) {
            case "paid":
                return <Badge className="bg-green-100 text-green-800">مدفوع</Badge>;
            case "partial":
                return <Badge className="bg-yellow-100 text-yellow-800">جزئي</Badge>;
            case "unpaid":
                return <Badge className="bg-red-100 text-red-800">غير مدفوع</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    const getBusDetails = (busId: number) => {
        const bus = buses.find((b) => b.id === busId);
        return bus ? `${bus.busNumber} (${bus.plateNumber})` : "-";
    };

    const getCompanyName = (companyId: number | null) => {
        if (!companyId) return "-";
        const company = companies.find((c) => c.id === companyId);
        return company?.name || "-";
    };

    const isDueSoon = (dueDate: string | null) => {
        if (!dueDate) return false;
        const due = new Date(dueDate);
        const today = new Date();
        const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays <= 7 && diffDays >= 0;
    };

    const isOverdue = (dueDate: string | null) => {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
    };

    // Stats
    const totalAmount = rentals.reduce((sum, r) => sum + r.rentalAmount, 0);
    const paidAmount = rentals.reduce((sum, r) => sum + (r.paidAmount || 0), 0);
    const unpaidAmount = totalAmount - paidAmount;
    const overdueCount = rentals.filter(r => r.paymentStatus !== 'paid' && isOverdue(r.dueDate)).length;

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-blue-600">{totalAmount.toLocaleString()} ر.س</div>
                        <p className="text-sm text-muted-foreground">إجمالي المستحقات</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-green-600">{paidAmount.toLocaleString()} ر.س</div>
                        <p className="text-sm text-muted-foreground">المدفوع</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-red-600">{unpaidAmount.toLocaleString()} ر.س</div>
                        <p className="text-sm text-muted-foreground">المتبقي</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-orange-600">{overdueCount}</div>
                        <p className="text-sm text-muted-foreground">متأخرة الدفع</p>
                    </CardContent>
                </Card>
            </div>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Receipt className="h-8 w-8 text-primary" />
                    <h1 className="text-3xl font-bold">عقود التأجير</h1>
                    <Badge variant="secondary">{rentals.length}</Badge>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => resetForm()}>
                            <Plus className="ml-2 h-4 w-4" />
                            إضافة عقد
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingRental ? "تعديل العقد" : "إضافة عقد جديد"}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>الباص *</Label>
                                    <Select
                                        value={formData.busId}
                                        onValueChange={(value) => setFormData({ ...formData, busId: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر الباص" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {buses.map((bus) => (
                                                <SelectItem key={bus.id} value={bus.id.toString()}>
                                                    {bus.busNumber} - {bus.plateNumber}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>شركة النقل</Label>
                                    <Select
                                        value={formData.companyId || "none"}
                                        onValueChange={(value) => setFormData({ ...formData, companyId: value === "none" ? "" : value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر الشركة" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">بدون شركة</SelectItem>
                                            {companies.map((company) => (
                                                <SelectItem key={company.id} value={company.id.toString()}>
                                                    {company.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>رحلة الباص (اختياري)</Label>
                                    <Select
                                        value={formData.busTripId || "none"}
                                        onValueChange={(value) => setFormData({ ...formData, busTripId: value === "none" ? "" : value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر الرحلة" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">بدون رحلة</SelectItem>
                                            {busTrips.map((trip) => (
                                                <SelectItem key={trip.id} value={trip.id.toString()}>
                                                    {trip.fromLocation} → {trip.toLocation} ({formatDate(trip.departureDate)})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>رقم العقد</Label>
                                    <Input
                                        value={formData.contractNumber}
                                        onChange={(e) => setFormData({ ...formData, contractNumber: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>قيمة التأجير (ر.س) *</Label>
                                    <Input
                                        type="number"
                                        value={formData.rentalAmount}
                                        onChange={(e) => setFormData({ ...formData, rentalAmount: parseFloat(e.target.value) || 0 })}
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>المبلغ المدفوع (ر.س)</Label>
                                    <Input
                                        type="number"
                                        value={formData.paidAmount}
                                        onChange={(e) => setFormData({ ...formData, paidAmount: parseFloat(e.target.value) || 0 })}
                                    />
                                </div>
                                <div>
                                    <Label>حالة الدفع</Label>
                                    <Select
                                        value={formData.paymentStatus}
                                        onValueChange={(value) => setFormData({ ...formData, paymentStatus: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="unpaid">غير مدفوع</SelectItem>
                                            <SelectItem value="partial">دفع جزئي</SelectItem>
                                            <SelectItem value="paid">مدفوع</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>طريقة الدفع</Label>
                                    <Select
                                        value={formData.paymentMethod || "none"}
                                        onValueChange={(value) => setFormData({ ...formData, paymentMethod: value === "none" ? "" : value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر الطريقة" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">غير محدد</SelectItem>
                                            <SelectItem value="cash">نقد</SelectItem>
                                            <SelectItem value="transfer">تحويل</SelectItem>
                                            <SelectItem value="check">شيك</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>تاريخ الاستحقاق</Label>
                                    <Input
                                        type="date"
                                        value={formData.dueDate}
                                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>المستلم</Label>
                                    <Input
                                        value={formData.receivedBy}
                                        onChange={(e) => setFormData({ ...formData, receivedBy: e.target.value })}
                                    />
                                </div>
                                <div className="col-span-2">
                                    <Label>ملاحظات</Label>
                                    <Textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        rows={3}
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <Button type="button" variant="outline" onClick={resetForm}>
                                    إلغاء
                                </Button>
                                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                                    {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                                    {editingRental ? "تحديث" : "إضافة"}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right">الباص</TableHead>
                                <TableHead className="text-right">الشركة</TableHead>
                                <TableHead className="text-right">رقم العقد</TableHead>
                                <TableHead className="text-right">القيمة</TableHead>
                                <TableHead className="text-right">المدفوع</TableHead>
                                <TableHead className="text-right">الاستحقاق</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">إجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rentals.map((rental) => (
                                <TableRow key={rental.id} className={isOverdue(rental.dueDate) && rental.paymentStatus !== 'paid' ? "bg-red-50" : ""}>
                                    <TableCell className="font-medium">{getBusDetails(rental.busId)}</TableCell>
                                    <TableCell>{getCompanyName(rental.companyId)}</TableCell>
                                    <TableCell>{rental.contractNumber || "-"}</TableCell>
                                    <TableCell>{rental.rentalAmount.toLocaleString()} ر.س</TableCell>
                                    <TableCell>{(rental.paidAmount || 0).toLocaleString()} ر.س</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {rental.dueDate ? formatDate(rental.dueDate) : "-"}
                                            {rental.paymentStatus !== 'paid' && isOverdue(rental.dueDate) && (
                                                <Badge className="bg-red-100 text-red-800 gap-1">
                                                    <AlertTriangle className="h-3 w-3" /> متأخر
                                                </Badge>
                                            )}
                                            {rental.paymentStatus !== 'paid' && isDueSoon(rental.dueDate) && !isOverdue(rental.dueDate) && (
                                                <Badge className="bg-yellow-100 text-yellow-800 gap-1">
                                                    <AlertTriangle className="h-3 w-3" /> قريب
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>{getPaymentStatusBadge(rental.paymentStatus)}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(rental)}>
                                                <Edit2 className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-red-600"
                                                onClick={() => {
                                                    if (confirm("هل أنت متأكد من حذف هذا العقد؟")) {
                                                        deleteMutation.mutate(rental.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {rentals.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                        لا توجد عقود تأجير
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
