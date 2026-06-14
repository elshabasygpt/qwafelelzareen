import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Calendar, Loader2, Eye, Download } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminBookings() {
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedBooking, setSelectedBooking] = useState<any>(null);
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: bookings, isLoading } = useQuery({
        queryKey: ['admin-bookings'],
        queryFn: api.bookings.getAll,
    });

    const updateStatusMutation = useMutation({
        mutationFn: ({ id, status }: { id: number; status: string }) =>
            api.bookings.updateStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
            queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
            toast({ title: "تم تحديث حالة الحجز بنجاح" });
            setSelectedBooking(null);
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في تحديث الحالة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            pending: "bg-yellow-100 text-yellow-800",
            confirmed: "bg-green-100 text-green-800",
            cancelled: "bg-red-100 text-red-800",
        };
        const labels: Record<string, string> = {
            pending: "قيد الانتظار",
            confirmed: "مؤكد",
            cancelled: "ملغي",
        };
        return (
            <Badge className={variants[status] || ""}>{labels[status] || status}</Badge>
        );
    };

    const filteredBookings = bookings?.filter((booking: any) => {
        const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
        const matchesSearch =
            searchTerm === "" ||
            booking.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            booking.phone.includes(searchTerm) ||
            booking.nationalId.includes(searchTerm);
        return matchesStatus && matchesSearch;
    });

    const exportToCSV = () => {
        if (!filteredBookings || filteredBookings.length === 0) {
            toast({ title: "لا توجد بيانات للتصدير", variant: "destructive" });
            return;
        }

        const headers = [
            "رقم الحجز",
            "اسم العميل",
            "الهاتف",
            "رقم الهوية",
            "عدد الركاب",
            "الحالة",
            "تاريخ الحجز",
        ];

        const rows = filteredBookings.map((b: any) => [
            b.id,
            b.customerName,
            b.phone,
            b.nationalId,
            b.passengersCount,
            b.status,
            formatDate(b.createdAt),
        ]);

        const csvContent = [
            headers.join(","),
            ...rows.map(row => row.join(",")),
        ].join("\n");

        const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `bookings_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-serif text-primary">إدارة الحجوزات</h1>
                    <p className="text-muted-foreground mt-1">
                        إجمالي الحجوزات: {bookings?.length || 0}
                    </p>
                </div>
                <Button onClick={exportToCSV} className="gap-2">
                    <Download className="h-4 w-4" />
                    تصدير CSV
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <Label>البحث</Label>
                            <Input
                                placeholder="ابحث بالاسم، الهاتف، أو رقم الهوية..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>الحالة</Label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="pending">قيد الانتظار</SelectItem>
                                    <SelectItem value="confirmed">مؤكد</SelectItem>
                                    <SelectItem value="cancelled">ملغي</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-end">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setSearchTerm("");
                                    setStatusFilter("all");
                                }}
                                className="w-full"
                            >
                                إعادة تعيين
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Bookings Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        قائمة الحجوزات
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredBookings && filteredBookings.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>#</TableHead>
                                    <TableHead>اسم العميل</TableHead>
                                    <TableHead>الهاتف</TableHead>
                                    <TableHead>رقم الهوية</TableHead>
                                    <TableHead>عدد الركاب</TableHead>
                                    <TableHead>الحالة</TableHead>
                                    <TableHead>التاريخ</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredBookings.map((booking: any) => (
                                    <TableRow key={booking.id}>
                                        <TableCell className="font-medium">#{booking.id}</TableCell>
                                        <TableCell>{booking.customerName}</TableCell>
                                        <TableCell className="ltr text-left">{booking.phone}</TableCell>
                                        <TableCell>{booking.nationalId}</TableCell>
                                        <TableCell>{booking.passengersCount}</TableCell>
                                        <TableCell>{getStatusBadge(booking.status)}</TableCell>
                                        <TableCell>{formatDate(booking.createdAt)}</TableCell>
                                        <TableCell>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="gap-1"
                                                onClick={() => setSelectedBooking(booking)}
                                            >
                                                <Eye className="h-4 w-4" />
                                                عرض
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-12 text-muted-foreground">
                            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">لا توجد حجوزات</p>
                            <p className="text-sm">لم يتم إضافة أي حجوزات بعد</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Booking Details Dialog */}
            <Dialog open={!!selectedBooking} onOpenChange={() => setSelectedBooking(null)}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>تفاصيل الحجز #{selectedBooking?.id}</DialogTitle>
                    </DialogHeader>
                    {selectedBooking && (
                        <div className="space-y-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">اسم العميل</Label>
                                    <p className="font-medium">{selectedBooking.customerName}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">رقم الهاتف</Label>
                                    <p className="font-medium ltr text-left">{selectedBooking.phone}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">رقم الهوية</Label>
                                    <p className="font-medium">{selectedBooking.nationalId}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">الجنسية</Label>
                                    <p className="font-medium">{selectedBooking.nationality || "غير محدد"}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">إجمالي الركاب</Label>
                                    <p className="font-medium">{selectedBooking.passengersCount}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">البالغون</Label>
                                    <p className="font-medium">{selectedBooking.adultsCount}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">الأطفال</Label>
                                    <p className="font-medium">{selectedBooking.childrenCount}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">الرضع</Label>
                                    <p className="font-medium">{selectedBooking.infantsCount}</p>
                                </div>
                                {selectedBooking.departureCity && (
                                    <div className="space-y-1">
                                        <Label className="text-muted-foreground">مدينة المغادرة</Label>
                                        <p className="font-medium">{selectedBooking.departureCity}</p>
                                    </div>
                                )}
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">تاريخ الحجز</Label>
                                    <p className="font-medium">{formatDate(selectedBooking.createdAt)}</p>
                                </div>
                            </div>

                            {selectedBooking.additionalPassengers && (
                                <div className="space-y-2">
                                    <Label className="text-muted-foreground">ركاب إضافيون</Label>
                                    <p className="text-sm bg-muted p-3 rounded-md whitespace-pre-wrap">
                                        {selectedBooking.additionalPassengers}
                                    </p>
                                </div>
                            )}

                            {selectedBooking.notes && (
                                <div className="space-y-2">
                                    <Label className="text-muted-foreground">ملاحظات</Label>
                                    <p className="text-sm bg-muted p-3 rounded-md whitespace-pre-wrap">
                                        {selectedBooking.notes}
                                    </p>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label>تحديث الحالة</Label>
                                <Select
                                    defaultValue={selectedBooking.status}
                                    onValueChange={(status) =>
                                        updateStatusMutation.mutate({ id: selectedBooking.id, status })
                                    }
                                    disabled={updateStatusMutation.isPending}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">قيد الانتظار</SelectItem>
                                        <SelectItem value="confirmed">مؤكد</SelectItem>
                                        <SelectItem value="cancelled">ملغي</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
