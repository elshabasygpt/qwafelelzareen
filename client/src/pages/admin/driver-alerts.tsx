import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, AlertCircle, Clock, CheckCircle, XCircle, Search, Eye, MessageSquare } from "lucide-react";

interface DriverAlert {
    id: number;
    driverId: number;
    alertType: string;
    description: string;
    tripId: number | null;
    pilgrimId: number | null;
    status: string;
    resolvedBy: number | null;
    resolvedAt: string | null;
    rejectionReason: string | null;
    createdAt: string;
    driverName?: string;
}

async function fetchDriverAlerts(): Promise<DriverAlert[]> {
    const res = await fetch("/api/driver-alerts", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب البلاغات");
    return res.json();
}

export default function DriverAlerts() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [selectedAlert, setSelectedAlert] = useState<DriverAlert | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [responseForm, setResponseForm] = useState({
        status: "",
        rejectionReason: "",
    });

    const { data: alerts = [], isLoading } = useQuery({
        queryKey: ["driver-alerts"],
        queryFn: fetchDriverAlerts,
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: any }) => {
            const res = await fetch(`/api/driver-alerts/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("فشل في تحديث البلاغ");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["driver-alerts"] });
            toast({ title: "تم تحديث البلاغ بنجاح" });
            setIsDialogOpen(false);
            setSelectedAlert(null);
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const handleViewAlert = (alert: DriverAlert) => {
        setSelectedAlert(alert);
        setResponseForm({
            status: alert.status,
            rejectionReason: alert.rejectionReason || "",
        });
        setIsDialogOpen(true);
    };

    const handleSubmitResponse = () => {
        if (!selectedAlert) return;
        updateMutation.mutate({
            id: selectedAlert.id,
            data: {
                status: responseForm.status,
                rejectionReason: responseForm.status === "rejected" ? responseForm.rejectionReason : null,
            },
        });
    };

    const getAlertTypeLabel = (type: string) => {
        const types: Record<string, string> = {
            residency: "عدم مطابقة إقامة",
            absence: "غياب معتمر",
            bus_issue: "مشاكل بالباص",
            delay: "تأخر غير مبرر",
            other: "أخرى",
        };
        return types[type] || type;
    };

    const getAlertTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            residency: "bg-red-100 text-red-800",
            absence: "bg-orange-100 text-orange-800",
            bus_issue: "bg-purple-100 text-purple-800",
            delay: "bg-yellow-100 text-yellow-800",
            other: "bg-gray-100 text-gray-800",
        };
        return colors[type] || "bg-gray-100 text-gray-800";
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "resolved":
                return <Badge className="bg-green-100 text-green-800 gap-1"><CheckCircle className="h-3 w-3" />تمت المعالجة</Badge>;
            case "rejected":
                return <Badge className="bg-red-100 text-red-800 gap-1"><XCircle className="h-3 w-3" />مرفوض</Badge>;
            default:
                return <Badge className="bg-yellow-100 text-yellow-800 gap-1"><Clock className="h-3 w-3" />تحت المراجعة</Badge>;
        }
    };

    const filteredAlerts = alerts.filter(alert => {
        const matchesSearch = alert.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === "all" || alert.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const pendingCount = alerts.filter(a => a.status === "pending").length;
    const resolvedCount = alerts.filter(a => a.status === "resolved").length;
    const rejectedCount = alerts.filter(a => a.status === "rejected").length;

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                    <AlertCircle className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold">بلاغات السائقين</h1>
                    <p className="text-sm text-muted-foreground">متابعة ومعالجة بلاغات السائقين</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-orange-50 to-orange-100">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-orange-600">إجمالي البلاغات</p>
                            <p className="text-2xl font-bold text-orange-700">{alerts.length}</p>
                        </div>
                        <AlertCircle className="h-8 w-8 text-orange-400" />
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-yellow-600">تحت المراجعة</p>
                            <p className="text-2xl font-bold text-yellow-700">{pendingCount}</p>
                        </div>
                        <Clock className="h-8 w-8 text-yellow-400" />
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-green-50 to-green-100">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-green-600">تمت المعالجة</p>
                            <p className="text-2xl font-bold text-green-700">{resolvedCount}</p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-green-400" />
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-red-50 to-red-100">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-red-600">مرفوض</p>
                            <p className="text-2xl font-bold text-red-700">{rejectedCount}</p>
                        </div>
                        <XCircle className="h-8 w-8 text-red-400" />
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="ابحث في البلاغات..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pr-10"
                            />
                        </div>
                        <Select value={filterStatus} onValueChange={setFilterStatus}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue placeholder="الحالة" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">جميع الحالات</SelectItem>
                                <SelectItem value="pending">تحت المراجعة</SelectItem>
                                <SelectItem value="resolved">تمت المعالجة</SelectItem>
                                <SelectItem value="rejected">مرفوض</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right">نوع البلاغ</TableHead>
                                <TableHead className="text-right">الوصف</TableHead>
                                <TableHead className="text-right">التاريخ</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">إجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredAlerts.map((alert) => (
                                <TableRow key={alert.id} className={alert.status === "pending" ? "bg-yellow-50" : ""}>
                                    <TableCell>
                                        <Badge className={getAlertTypeColor(alert.alertType)}>
                                            {getAlertTypeLabel(alert.alertType)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="max-w-xs truncate">{alert.description}</TableCell>
                                    <TableCell>{new Date(alert.createdAt).toLocaleDateString('ar-SA')}</TableCell>
                                    <TableCell>{getStatusBadge(alert.status)}</TableCell>
                                    <TableCell>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleViewAlert(alert)}
                                            className="gap-1"
                                        >
                                            <Eye className="h-4 w-4" />
                                            عرض
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {alerts.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        لا توجد بلاغات
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Alert Detail Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <MessageSquare className="h-5 w-5" />
                            تفاصيل البلاغ
                        </DialogTitle>
                    </DialogHeader>
                    {selectedAlert && (
                        <div className="space-y-4">
                            <div className="p-4 bg-gray-50 rounded-lg space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">نوع البلاغ:</span>
                                    <Badge className={getAlertTypeColor(selectedAlert.alertType)}>
                                        {getAlertTypeLabel(selectedAlert.alertType)}
                                    </Badge>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">التاريخ:</span>
                                    <span>{new Date(selectedAlert.createdAt).toLocaleString('ar-SA')}</span>
                                </div>
                                <div>
                                    <span className="text-sm text-muted-foreground">الوصف:</span>
                                    <p className="mt-1 p-2 bg-white rounded border">{selectedAlert.description}</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <Label>تحديث الحالة</Label>
                                    <Select
                                        value={responseForm.status}
                                        onValueChange={(value) => setResponseForm({ ...responseForm, status: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">تحت المراجعة</SelectItem>
                                            <SelectItem value="resolved">تمت المعالجة</SelectItem>
                                            <SelectItem value="rejected">رفض</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {responseForm.status === "rejected" && (
                                    <div>
                                        <Label>سبب الرفض</Label>
                                        <Textarea
                                            value={responseForm.rejectionReason}
                                            onChange={(e) => setResponseForm({ ...responseForm, rejectionReason: e.target.value })}
                                            placeholder="اكتب سبب الرفض..."
                                            rows={3}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-2 justify-end">
                                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    إغلاق
                                </Button>
                                <Button
                                    onClick={handleSubmitResponse}
                                    disabled={updateMutation.isPending}
                                >
                                    {updateMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                                    حفظ
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
