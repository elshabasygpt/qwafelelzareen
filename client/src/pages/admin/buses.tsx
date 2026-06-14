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
import { Loader2, Plus, Edit2, Trash2, Bus, Users, FileSpreadsheet, FileText, Search, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { exportToExcel, exportToPDF } from "@/utils/export-utils";


interface TransportCompany {
    id: number;
    name: string;
}

interface BusData {
    id: number;
    companyId: number | null;
    busNumber: string;
    plateNumber: string;
    seatsCount: number;
    status: string;
    model: string | null;
    year: number | null;
    notes: string | null;
    createdAt: string | null;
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

export default function Buses() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingBus, setEditingBus] = useState<BusData | null>(null);
    const [formData, setFormData] = useState({
        companyId: "",
        busNumber: "",
        plateNumber: "",
        seatsCount: 50,
        status: "available",
        model: "",
        year: new Date().getFullYear(),
        notes: "",
    });
    const [searchTerm, setSearchTerm] = useState("");

    const { data: buses = [], isLoading } = useQuery({
        queryKey: ["buses"],
        queryFn: fetchBuses,
    });

    const { data: companies = [] } = useQuery({
        queryKey: ["transport-companies"],
        queryFn: fetchCompanies,
    });

    const createMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch("/api/buses", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...data,
                    companyId: data.companyId ? parseInt(data.companyId) : null,
                }),
            });
            if (!res.ok) throw new Error("فشل في إنشاء الباص");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["buses"] });
            toast({ title: "تم إنشاء الباص بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: any }) => {
            const res = await fetch(`/api/buses/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...data,
                    companyId: data.companyId ? parseInt(data.companyId) : null,
                }),
            });
            if (!res.ok) throw new Error("فشل في تحديث الباص");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["buses"] });
            toast({ title: "تم تحديث الباص بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            const res = await fetch(`/api/buses/${id}`, {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok) throw new Error("فشل في حذف الباص");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["buses"] });
            toast({ title: "تم حذف الباص بنجاح" });
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const resetForm = () => {
        setFormData({
            companyId: "",
            busNumber: "",
            plateNumber: "",
            seatsCount: 50,
            status: "available",
            model: "",
            year: new Date().getFullYear(),
            notes: "",
        });
        setEditingBus(null);
        setIsDialogOpen(false);
    };

    const handleEdit = (bus: BusData) => {
        setEditingBus(bus);
        setFormData({
            companyId: bus.companyId?.toString() || "",
            busNumber: bus.busNumber,
            plateNumber: bus.plateNumber,
            seatsCount: bus.seatsCount,
            status: bus.status,
            model: bus.model || "",
            year: bus.year || new Date().getFullYear(),
            notes: bus.notes || "",
        });
        setIsDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingBus) {
            updateMutation.mutate({ id: editingBus.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "available":
                return <Badge className="bg-green-100 text-green-800">متاح</Badge>;
            case "in_use":
                return <Badge className="bg-blue-100 text-blue-800">مستخدم</Badge>;
            case "out_of_service":
                return <Badge className="bg-red-100 text-red-800">خارج الخدمة</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    const getCompanyName = (companyId: number | null) => {
        if (!companyId) return "-";
        const company = companies.find((c) => c.id === companyId);
        return company?.name || "-";
    };

    // Export functions
    const handleExportExcel = () => {
        try {
            exportToExcel({
                filename: 'buses',
                title: 'الباصات',
                columns: [
                    { header: 'رقم الباص', key: 'busNumber', width: 15 },
                    { header: 'رقم اللوحة', key: 'plateNumber', width: 15 },
                    { header: 'الشركة', key: 'companyName', width: 20 },
                    { header: 'عدد المقاعد', key: 'seatsCount', width: 12 },
                    { header: 'الموديل', key: 'model', width: 15 },
                    { header: 'السنة', key: 'year', width: 10 },
                    { header: 'الحالة', key: 'statusText', width: 15 },
                ],
                data: buses.map(bus => ({
                    ...bus,
                    companyName: getCompanyName(bus.companyId),
                    statusText: bus.status === 'available' ? 'متاح' : bus.status === 'in_use' ? 'مستخدم' : 'خارج الخدمة',
                })),
            });
            toast({ title: "تم تصدير Excel بنجاح" });
        } catch (error: any) {
            toast({ title: "خطأ", description: error.message, variant: "destructive" });
        }
    };

    const handleExportPDF = async () => {
        try {
            await exportToPDF({
                filename: 'buses',
                title: 'قائمة الباصات',
                columns: [
                    { header: 'رقم الباص', key: 'busNumber' },
                    { header: 'رقم اللوحة', key: 'plateNumber' },
                    { header: 'الشركة', key: 'companyName' },
                    { header: 'المقاعد', key: 'seatsCount' },
                    { header: 'الموديل', key: 'model' },
                    { header: 'السنة', key: 'year' },
                    { header: 'الحالة', key: 'statusText' },
                ],
                data: buses.map(bus => ({
                    ...bus,
                    companyName: getCompanyName(bus.companyId),
                    statusText: bus.status === 'available' ? 'متاح' : bus.status === 'in_use' ? 'مستخدم' : 'خارج الخدمة',
                })),
            });
            toast({ title: "تم تصدير PDF بنجاح" });
        } catch (error: any) {
            toast({ title: "خطأ", description: error.message, variant: "destructive" });
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    // Statistics
    const availableBuses = buses.filter(b => b.status === 'available').length;
    const inUseBuses = buses.filter(b => b.status === 'in_use').length;
    const outOfServiceBuses = buses.filter(b => b.status === 'out_of_service').length;
    const totalSeats = buses.reduce((sum, b) => sum + b.seatsCount, 0);

    // Filter buses by search
    const filteredBuses = buses.filter(bus =>
        bus.busNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bus.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (bus.model && bus.model.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <Bus className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">إدارة الباصات</h1>
                        <p className="text-sm text-muted-foreground">إدارة وتتبع جميع الباصات</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleExportExcel} className="gap-2">
                        <FileSpreadsheet className="h-4 w-4" />
                        Excel
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-2">
                        <FileText className="h-4 w-4" />
                        PDF
                    </Button>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button onClick={() => resetForm()} className="gap-2">
                                <Plus className="h-4 w-4" />
                                إضافة باص
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg">
                            <DialogHeader>
                                <DialogTitle>{editingBus ? "تعديل الباص" : "إضافة باص جديد"}</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>رقم الباص *</Label>
                                        <Input
                                            value={formData.busNumber}
                                            onChange={(e) => setFormData({ ...formData, busNumber: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label>رقم اللوحة *</Label>
                                        <Input
                                            value={formData.plateNumber}
                                            onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value })}
                                            required
                                        />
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
                                        <Label>عدد المقاعد *</Label>
                                        <Input
                                            type="number"
                                            value={formData.seatsCount}
                                            onChange={(e) => setFormData({ ...formData, seatsCount: parseInt(e.target.value) || 50 })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label>الموديل</Label>
                                        <Input
                                            value={formData.model}
                                            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <Label>سنة الصنع</Label>
                                        <Input
                                            type="number"
                                            value={formData.year}
                                            onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || 2024 })}
                                        />
                                    </div>
                                    <div>
                                        <Label>الحالة</Label>
                                        <Select
                                            value={formData.status}
                                            onValueChange={(value) => setFormData({ ...formData, status: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="available">متاح</SelectItem>
                                                <SelectItem value="in_use">مستخدم</SelectItem>
                                                <SelectItem value="out_of_service">خارج الخدمة</SelectItem>
                                            </SelectContent>
                                        </Select>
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
                                        {editingBus ? "تحديث" : "إضافة"}
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-blue-600 font-medium">إجمالي الباصات</p>
                                <p className="text-2xl font-bold text-blue-700">{buses.length}</p>
                            </div>
                            <div className="p-3 bg-blue-200 rounded-full">
                                <Bus className="h-5 w-5 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-green-600 font-medium">متاح</p>
                                <p className="text-2xl font-bold text-green-700">{availableBuses}</p>
                            </div>
                            <div className="p-3 bg-green-200 rounded-full">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-orange-600 font-medium">مستخدم</p>
                                <p className="text-2xl font-bold text-orange-700">{inUseBuses}</p>
                            </div>
                            <div className="p-3 bg-orange-200 rounded-full">
                                <Clock className="h-5 w-5 text-orange-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-purple-600 font-medium">إجمالي المقاعد</p>
                                <p className="text-2xl font-bold text-purple-700">{totalSeats}</p>
                            </div>
                            <div className="p-3 bg-purple-200 rounded-full">
                                <Users className="h-5 w-5 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="p-4">
                    <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="ابحث برقم الباص، اللوحة، أو الموديل..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pr-10"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right">رقم الباص</TableHead>
                                <TableHead className="text-right">رقم اللوحة</TableHead>
                                <TableHead className="text-right">الشركة</TableHead>
                                <TableHead className="text-right">المقاعد</TableHead>
                                <TableHead className="text-right">الموديل</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">إجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredBuses.map((bus) => (
                                <TableRow key={bus.id}>
                                    <TableCell className="font-medium">{bus.busNumber}</TableCell>
                                    <TableCell dir="ltr">{bus.plateNumber}</TableCell>
                                    <TableCell>{getCompanyName(bus.companyId)}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Users className="h-4 w-4 text-muted-foreground" />
                                            {bus.seatsCount}
                                        </div>
                                    </TableCell>
                                    <TableCell>{bus.model || "-"} {bus.year ? `(${bus.year})` : ""}</TableCell>
                                    <TableCell>{getStatusBadge(bus.status)}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(bus)}>
                                                <Edit2 className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-red-600"
                                                onClick={() => {
                                                    if (confirm("هل أنت متأكد من حذف هذا الباص؟")) {
                                                        deleteMutation.mutate(bus.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {buses.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                        لا توجد باصات مسجلة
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
