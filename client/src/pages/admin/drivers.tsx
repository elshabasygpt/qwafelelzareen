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
import { Loader2, Plus, Edit2, Trash2, User, Phone, AlertTriangle, FileSpreadsheet, FileText, Search, CheckCircle, XCircle, Users } from "lucide-react";
import { exportToExcel, exportToPDF } from "@/utils/export-utils";

interface TransportCompany {
    id: number;
    name: string;
}

interface DriverData {
    id: number;
    fullName: string;
    nationalId: string;
    phone: string;
    residencyExpiry: string | null;
    licenseExpiry: string | null;
    companyId: number | null;
    status: string;
    notes: string | null;
    createdAt: string | null;
}

async function fetchDrivers(): Promise<DriverData[]> {
    const res = await fetch("/api/drivers", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب السائقين");
    return res.json();
}

async function fetchCompanies(): Promise<TransportCompany[]> {
    const res = await fetch("/api/transport-companies", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الشركات");
    return res.json();
}

export default function Drivers() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingDriver, setEditingDriver] = useState<DriverData | null>(null);
    const [formData, setFormData] = useState({
        fullName: "",
        nationalId: "",
        phone: "",
        residencyExpiry: "",
        licenseExpiry: "",
        companyId: "",
        status: "active",
        notes: "",
        // Login credentials
        username: "",
        password: "",
    });
    const [searchTerm, setSearchTerm] = useState("");

    const { data: drivers = [], isLoading } = useQuery({
        queryKey: ["drivers"],
        queryFn: fetchDrivers,
    });

    const { data: companies = [] } = useQuery({
        queryKey: ["transport-companies"],
        queryFn: fetchCompanies,
    });

    const createMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch("/api/drivers", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...data,
                    companyId: data.companyId ? parseInt(data.companyId) : null,
                }),
            });
            if (!res.ok) throw new Error("فشل في إنشاء السائق");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["drivers"] });
            toast({ title: "تم إنشاء السائق بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: any }) => {
            const res = await fetch(`/api/drivers/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...data,
                    companyId: data.companyId ? parseInt(data.companyId) : null,
                }),
            });
            if (!res.ok) throw new Error("فشل في تحديث السائق");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["drivers"] });
            toast({ title: "تم تحديث السائق بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            const res = await fetch(`/api/drivers/${id}`, {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok) throw new Error("فشل في حذف السائق");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["drivers"] });
            toast({ title: "تم حذف السائق بنجاح" });
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const resetForm = () => {
        setFormData({
            fullName: "",
            nationalId: "",
            phone: "",
            residencyExpiry: "",
            licenseExpiry: "",
            companyId: "",
            status: "active",
            notes: "",
            username: "",
            password: "",
        });
        setEditingDriver(null);
        setIsDialogOpen(false);
    };

    const handleEdit = (driver: DriverData) => {
        setEditingDriver(driver);
        setFormData({
            fullName: driver.fullName,
            nationalId: driver.nationalId,
            phone: driver.phone,
            residencyExpiry: driver.residencyExpiry || "",
            licenseExpiry: driver.licenseExpiry || "",
            companyId: driver.companyId?.toString() || "",
            status: driver.status,
            notes: driver.notes || "",
            username: (driver as any).username || "",
            password: "",
        });
        setIsDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingDriver) {
            updateMutation.mutate({ id: editingDriver.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const isExpiringSoon = (date: string | null) => {
        if (!date) return false;
        const expiryDate = new Date(date);
        const today = new Date();
        const diffDays = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays <= 30 && diffDays >= 0;
    };

    const isExpired = (date: string | null) => {
        if (!date) return false;
        return new Date(date) < new Date();
    };

    const getExpiryBadge = (date: string | null) => {
        if (!date) return null;
        if (isExpired(date)) {
            return <Badge className="bg-red-100 text-red-800 gap-1"><AlertTriangle className="h-3 w-3" /> منتهي</Badge>;
        }
        if (isExpiringSoon(date)) {
            return <Badge className="bg-yellow-100 text-yellow-800 gap-1"><AlertTriangle className="h-3 w-3" /> قارب</Badge>;
        }
        return <Badge className="bg-green-100 text-green-800">ساري</Badge>;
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
                filename: 'drivers',
                title: 'السائقين',
                columns: [
                    { header: 'الاسم', key: 'fullName', width: 25 },
                    { header: 'رقم الهوية', key: 'nationalId', width: 15 },
                    { header: 'الجوال', key: 'phone', width: 15 },
                    { header: 'الشركة', key: 'companyName', width: 20 },
                    { header: 'انتهاء الإقامة', key: 'residencyExpiry', width: 15 },
                    { header: 'انتهاء الرخصة', key: 'licenseExpiry', width: 15 },
                    { header: 'الحالة', key: 'statusText', width: 12 },
                ],
                data: drivers.map(d => ({
                    ...d,
                    companyName: getCompanyName(d.companyId),
                    statusText: d.status === 'active' ? 'نشط' : 'غير نشط',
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
                filename: 'drivers',
                title: 'قائمة السائقين',
                columns: [
                    { header: 'الاسم', key: 'fullName' },
                    { header: 'الهوية', key: 'nationalId' },
                    { header: 'الجوال', key: 'phone' },
                    { header: 'الشركة', key: 'companyName' },
                    { header: 'الحالة', key: 'statusText' },
                ],
                data: drivers.map(d => ({
                    ...d,
                    companyName: getCompanyName(d.companyId),
                    statusText: d.status === 'active' ? 'نشط' : 'غير نشط',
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

    // Count drivers with expiring documents
    const expiringCount = drivers.filter(d => isExpiringSoon(d.residencyExpiry) || isExpiringSoon(d.licenseExpiry)).length;
    const expiredCount = drivers.filter(d => isExpired(d.residencyExpiry) || isExpired(d.licenseExpiry)).length;
    const activeDrivers = drivers.filter(d => d.status === 'active').length;

    // Filter drivers by search
    const filteredDrivers = drivers.filter(driver =>
        driver.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        driver.nationalId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (driver.phone && driver.phone.includes(searchTerm))
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                        <User className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">إدارة السائقين</h1>
                        <p className="text-sm text-muted-foreground">إدارة بيانات ورخص السائقين</p>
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
                                إضافة سائق
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg">
                            <DialogHeader>
                                <DialogTitle>{editingDriver ? "تعديل السائق" : "إضافة سائق جديد"}</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <Label>الاسم الكامل *</Label>
                                        <Input
                                            value={formData.fullName}
                                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label>رقم الهوية/الإقامة *</Label>
                                        <Input
                                            value={formData.nationalId}
                                            onChange={(e) => setFormData({ ...formData, nationalId: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label>رقم الجوال *</Label>
                                        <Input
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label>تاريخ انتهاء الإقامة</Label>
                                        <Input
                                            type="date"
                                            value={formData.residencyExpiry}
                                            onChange={(e) => setFormData({ ...formData, residencyExpiry: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <Label>تاريخ انتهاء الرخصة</Label>
                                        <Input
                                            type="date"
                                            value={formData.licenseExpiry}
                                            onChange={(e) => setFormData({ ...formData, licenseExpiry: e.target.value })}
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
                                        <Label>الحالة</Label>
                                        <Select
                                            value={formData.status}
                                            onValueChange={(value) => setFormData({ ...formData, status: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="active">نشط</SelectItem>
                                                <SelectItem value="inactive">غير نشط</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {/* Login Credentials */}
                                    <div className="col-span-2 pt-2 border-t">
                                        <p className="text-sm font-medium text-blue-600 mb-3">بيانات دخول بوابة السائق</p>
                                    </div>
                                    <div>
                                        <Label>اسم المستخدم</Label>
                                        <Input
                                            value={formData.username}
                                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                            placeholder="driver123"
                                        />
                                    </div>
                                    <div>
                                        <Label>كلمة المرور {editingDriver && "(اتركها فارغة للإبقاء على الحالية)"}</Label>
                                        <Input
                                            type="password"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            placeholder="••••••"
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
                                        {editingDriver ? "تحديث" : "إضافة"}
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-emerald-600 font-medium">إجمالي السائقين</p>
                                <p className="text-2xl font-bold text-emerald-700">{drivers.length}</p>
                            </div>
                            <div className="p-3 bg-emerald-200 rounded-full">
                                <Users className="h-5 w-5 text-emerald-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-green-600 font-medium">نشط</p>
                                <p className="text-2xl font-bold text-green-700">{activeDrivers}</p>
                            </div>
                            <div className="p-3 bg-green-200 rounded-full">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-yellow-600 font-medium">قارب على الانتهاء</p>
                                <p className="text-2xl font-bold text-yellow-700">{expiringCount}</p>
                            </div>
                            <div className="p-3 bg-yellow-200 rounded-full">
                                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-red-600 font-medium">منتهي</p>
                                <p className="text-2xl font-bold text-red-700">{expiredCount}</p>
                            </div>
                            <div className="p-3 bg-red-200 rounded-full">
                                <XCircle className="h-5 w-5 text-red-600" />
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
                            placeholder="ابحث بالاسم، رقم الهوية، أو الجوال..."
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
                                <TableHead className="text-right">الاسم</TableHead>
                                <TableHead className="text-right">رقم الهوية</TableHead>
                                <TableHead className="text-right">الجوال</TableHead>
                                <TableHead className="text-right">الشركة</TableHead>
                                <TableHead className="text-right">الإقامة</TableHead>
                                <TableHead className="text-right">الرخصة</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">إجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredDrivers.map((driver) => (
                                <TableRow key={driver.id} className={(isExpired(driver.residencyExpiry) || isExpired(driver.licenseExpiry)) ? "bg-red-50" : ""}>
                                    <TableCell className="font-medium">{driver.fullName}</TableCell>
                                    <TableCell dir="ltr">{driver.nationalId}</TableCell>
                                    <TableCell dir="ltr">{driver.phone}</TableCell>
                                    <TableCell>{getCompanyName(driver.companyId)}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {driver.residencyExpiry || "-"}
                                            {getExpiryBadge(driver.residencyExpiry)}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {driver.licenseExpiry || "-"}
                                            {getExpiryBadge(driver.licenseExpiry)}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={driver.status === "active" ? "default" : "secondary"}>
                                            {driver.status === "active" ? "نشط" : "غير نشط"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(driver)}>
                                                <Edit2 className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-red-600"
                                                onClick={() => {
                                                    if (confirm("هل أنت متأكد من حذف هذا السائق؟")) {
                                                        deleteMutation.mutate(driver.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {drivers.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                        لا يوجد سائقين مسجلين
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
