import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Edit2, Trash2, Building2, Phone, Mail, MapPin, FileSpreadsheet, FileText, Search, CheckCircle, XCircle } from "lucide-react";
import { exportToExcel, exportToPDF } from "@/utils/export-utils";

interface TransportCompany {
    id: number;
    name: string;
    contractNumber: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    status: string;
    notes: string | null;
    createdAt: string | null;
}

async function fetchCompanies(): Promise<TransportCompany[]> {
    const res = await fetch("/api/transport-companies", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الشركات");
    return res.json();
}

export default function TransportCompanies() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingCompany, setEditingCompany] = useState<TransportCompany | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        contractNumber: "",
        phone: "",
        email: "",
        address: "",
        status: "active",
        notes: "",
    });
    const [searchTerm, setSearchTerm] = useState("");

    const { data: companies = [], isLoading } = useQuery({
        queryKey: ["transport-companies"],
        queryFn: fetchCompanies,
    });

    const createMutation = useMutation({
        mutationFn: async (data: typeof formData) => {
            const res = await fetch("/api/transport-companies", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("فشل في إنشاء الشركة");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transport-companies"] });
            toast({ title: "تم إنشاء الشركة بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
            const res = await fetch(`/api/transport-companies/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("فشل في تحديث الشركة");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transport-companies"] });
            toast({ title: "تم تحديث الشركة بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            const res = await fetch(`/api/transport-companies/${id}`, {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok) throw new Error("فشل في حذف الشركة");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transport-companies"] });
            toast({ title: "تم حذف الشركة بنجاح" });
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const resetForm = () => {
        setFormData({ name: "", contractNumber: "", phone: "", email: "", address: "", status: "active", notes: "" });
        setEditingCompany(null);
        setIsDialogOpen(false);
    };

    const handleEdit = (company: TransportCompany) => {
        setEditingCompany(company);
        setFormData({
            name: company.name,
            contractNumber: company.contractNumber || "",
            phone: company.phone || "",
            email: company.email || "",
            address: company.address || "",
            status: company.status,
            notes: company.notes || "",
        });
        setIsDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingCompany) {
            updateMutation.mutate({ id: editingCompany.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    // Export functions
    const handleExportExcel = () => {
        try {
            exportToExcel({
                filename: 'transport_companies',
                title: 'شركات النقل',
                columns: [
                    { header: 'اسم الشركة', key: 'name', width: 25 },
                    { header: 'رقم العقد', key: 'contractNumber', width: 15 },
                    { header: 'الهاتف', key: 'phone', width: 15 },
                    { header: 'البريد', key: 'email', width: 25 },
                    { header: 'العنوان', key: 'address', width: 30 },
                    { header: 'الحالة', key: 'statusText', width: 12 },
                ],
                data: companies.map(c => ({
                    ...c,
                    statusText: c.status === 'active' ? 'نشط' : 'غير نشط',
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
                filename: 'transport_companies',
                title: 'قائمة شركات النقل',
                columns: [
                    { header: 'اسم الشركة', key: 'name' },
                    { header: 'رقم العقد', key: 'contractNumber' },
                    { header: 'الهاتف', key: 'phone' },
                    { header: 'البريد', key: 'email' },
                    { header: 'الحالة', key: 'statusText' },
                ],
                data: companies.map(c => ({
                    ...c,
                    statusText: c.status === 'active' ? 'نشط' : 'غير نشط',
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
    const activeCompanies = companies.filter(c => c.status === 'active').length;
    const inactiveCompanies = companies.filter(c => c.status !== 'active').length;

    // Filter companies by search
    const filteredCompanies = companies.filter(company =>
        company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (company.contractNumber && company.contractNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (company.phone && company.phone.includes(searchTerm))
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                        <Building2 className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">إدارة شركات النقل</h1>
                        <p className="text-sm text-muted-foreground">إدارة شركات النقل المتعاقدة</p>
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
                                إضافة شركة
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg">
                            <DialogHeader>
                                <DialogTitle>{editingCompany ? "تعديل الشركة" : "إضافة شركة جديدة"}</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <Label>اسم الشركة *</Label>
                                        <Input
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label>رقم العقد</Label>
                                        <Input
                                            value={formData.contractNumber}
                                            onChange={(e) => setFormData({ ...formData, contractNumber: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <Label>رقم الهاتف</Label>
                                        <Input
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <Label>البريد الإلكتروني</Label>
                                        <Input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                                                <SelectItem value="active">نشط</SelectItem>
                                                <SelectItem value="inactive">غير نشط</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="col-span-2">
                                        <Label>العنوان</Label>
                                        <Input
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
                                        {editingCompany ? "تحديث" : "إضافة"}
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-indigo-600 font-medium">إجمالي الشركات</p>
                                <p className="text-2xl font-bold text-indigo-700">{companies.length}</p>
                            </div>
                            <div className="p-3 bg-indigo-200 rounded-full">
                                <Building2 className="h-5 w-5 text-indigo-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-green-600 font-medium">نشطة</p>
                                <p className="text-2xl font-bold text-green-700">{activeCompanies}</p>
                            </div>
                            <div className="p-3 bg-green-200 rounded-full">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-red-600 font-medium">غير نشطة</p>
                                <p className="text-2xl font-bold text-red-700">{inactiveCompanies}</p>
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
                            placeholder="ابحث باسم الشركة، رقم العقد، أو الهاتف..."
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
                                <TableHead className="text-right">اسم الشركة</TableHead>
                                <TableHead className="text-right">رقم العقد</TableHead>
                                <TableHead className="text-right">الهاتف</TableHead>
                                <TableHead className="text-right">البريد</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">إجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredCompanies.map((company) => (
                                <TableRow key={company.id}>
                                    <TableCell className="font-medium">{company.name}</TableCell>
                                    <TableCell>{company.contractNumber || "-"}</TableCell>
                                    <TableCell dir="ltr">{company.phone || "-"}</TableCell>
                                    <TableCell>{company.email || "-"}</TableCell>
                                    <TableCell>
                                        <Badge variant={company.status === "active" ? "default" : "secondary"}>
                                            {company.status === "active" ? "نشط" : "غير نشط"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(company)}>
                                                <Edit2 className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-red-600"
                                                onClick={() => {
                                                    if (confirm("هل أنت متأكد من حذف هذه الشركة؟")) {
                                                        deleteMutation.mutate(company.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {companies.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                        لا توجد شركات نقل مسجلة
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
