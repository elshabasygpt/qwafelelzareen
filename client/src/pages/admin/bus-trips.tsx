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
import { Loader2, Plus, Edit2, Trash2, MapPin, Calendar, Users, FileSpreadsheet, FileText } from "lucide-react";
import { formatDate } from "@/utils/formatDate";
import { exportToExcel, exportToPDF } from "@/utils/export-utils";


interface BusData {
    id: number;
    busNumber: string;
    plateNumber: string;
}

interface DriverData {
    id: number;
    fullName: string;
}

interface Trip {
    id: number;
    title: string;
    departureDate: string;
}

interface BusTripData {
    id: number;
    busId: number;
    primaryDriverId: number | null;
    backupDriverId: number | null;
    tripId: number | null;
    departureDate: string;
    departureTime: string | null;
    arrivalDate: string | null;
    arrivalTime: string | null;
    fromLocation: string;
    toLocation: string;
    pilgrimsCount: number | null;
    status: string;
    notes: string | null;
    createdAt: string | null;
}

async function fetchBusTrips(): Promise<BusTripData[]> {
    const res = await fetch("/api/bus-trips", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الرحلات");
    return res.json();
}

async function fetchBuses(): Promise<BusData[]> {
    const res = await fetch("/api/buses", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الباصات");
    return res.json();
}

async function fetchDrivers(): Promise<DriverData[]> {
    const res = await fetch("/api/drivers", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب السائقين");
    return res.json();
}

async function fetchTrips(): Promise<Trip[]> {
    const res = await fetch("/api/trips", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب رحلات المعتمرين");
    return res.json();
}

export default function BusTrips() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingTrip, setEditingTrip] = useState<BusTripData | null>(null);
    const [formData, setFormData] = useState({
        busId: "",
        primaryDriverId: "",
        backupDriverId: "",
        tripId: "",
        departureDate: "",
        departureTime: "",
        arrivalDate: "",
        arrivalTime: "",
        fromLocation: "",
        toLocation: "",
        pilgrimsCount: 0,
        status: "scheduled",
        notes: "",
    });

    const { data: busTrips = [], isLoading } = useQuery({
        queryKey: ["bus-trips"],
        queryFn: fetchBusTrips,
    });

    const { data: buses = [] } = useQuery({
        queryKey: ["buses"],
        queryFn: fetchBuses,
    });

    const { data: drivers = [] } = useQuery({
        queryKey: ["drivers"],
        queryFn: fetchDrivers,
    });

    const { data: trips = [] } = useQuery({
        queryKey: ["trips"],
        queryFn: fetchTrips,
    });

    const createMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch("/api/bus-trips", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...data,
                    busId: parseInt(data.busId),
                    primaryDriverId: data.primaryDriverId ? parseInt(data.primaryDriverId) : null,
                    backupDriverId: data.backupDriverId ? parseInt(data.backupDriverId) : null,
                    tripId: data.tripId ? parseInt(data.tripId) : null,
                }),
            });
            if (!res.ok) throw new Error("فشل في إنشاء الرحلة");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bus-trips"] });
            toast({ title: "تم إنشاء الرحلة بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: any }) => {
            const res = await fetch(`/api/bus-trips/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...data,
                    busId: parseInt(data.busId),
                    primaryDriverId: data.primaryDriverId ? parseInt(data.primaryDriverId) : null,
                    backupDriverId: data.backupDriverId ? parseInt(data.backupDriverId) : null,
                    tripId: data.tripId ? parseInt(data.tripId) : null,
                }),
            });
            if (!res.ok) throw new Error("فشل في تحديث الرحلة");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bus-trips"] });
            toast({ title: "تم تحديث الرحلة بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            const res = await fetch(`/api/bus-trips/${id}`, {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok) throw new Error("فشل في حذف الرحلة");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bus-trips"] });
            toast({ title: "تم حذف الرحلة بنجاح" });
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const resetForm = () => {
        setFormData({
            busId: "",
            primaryDriverId: "",
            backupDriverId: "",
            tripId: "",
            departureDate: "",
            departureTime: "",
            arrivalDate: "",
            arrivalTime: "",
            fromLocation: "",
            toLocation: "",
            pilgrimsCount: 0,
            status: "scheduled",
            notes: "",
        });
        setEditingTrip(null);
        setIsDialogOpen(false);
    };

    const handleEdit = (trip: BusTripData) => {
        setEditingTrip(trip);
        setFormData({
            busId: trip.busId.toString(),
            primaryDriverId: trip.primaryDriverId?.toString() || "",
            backupDriverId: trip.backupDriverId?.toString() || "",
            tripId: trip.tripId?.toString() || "",
            departureDate: trip.departureDate,
            departureTime: trip.departureTime || "",
            arrivalDate: trip.arrivalDate || "",
            arrivalTime: trip.arrivalTime || "",
            fromLocation: trip.fromLocation,
            toLocation: trip.toLocation,
            pilgrimsCount: trip.pilgrimsCount || 0,
            status: trip.status,
            notes: trip.notes || "",
        });
        setIsDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingTrip) {
            updateMutation.mutate({ id: editingTrip.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "scheduled":
                return <Badge className="bg-gray-100 text-gray-800">مجدولة</Badge>;
            case "departed":
                return <Badge className="bg-blue-100 text-blue-800">منطلقة</Badge>;
            case "completed":
                return <Badge className="bg-green-100 text-green-800">مكتملة</Badge>;
            case "cancelled":
                return <Badge className="bg-red-100 text-red-800">ملغية</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    const getBusDetails = (busId: number) => {
        const bus = buses.find((b) => b.id === busId);
        return bus ? `${bus.busNumber} (${bus.plateNumber})` : "-";
    };

    const getDriverName = (driverId: number | null) => {
        if (!driverId) return "-";
        const driver = drivers.find((d) => d.id === driverId);
        return driver?.fullName || "-";
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <MapPin className="h-8 w-8 text-primary" />
                    <h1 className="text-3xl font-bold">رحلات الباصات</h1>
                    <Badge variant="secondary">{busTrips.length}</Badge>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => resetForm()}>
                            <Plus className="ml-2 h-4 w-4" />
                            إضافة رحلة
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingTrip ? "تعديل الرحلة" : "إضافة رحلة جديدة"}</DialogTitle>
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
                                    <Label>رحلة المعتمرين (اختياري)</Label>
                                    <Select
                                        value={formData.tripId || "none"}
                                        onValueChange={(value) => setFormData({ ...formData, tripId: value === "none" ? "" : value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر الرحلة" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">بدون ربط</SelectItem>
                                            {trips.map((trip) => (
                                                <SelectItem key={trip.id} value={trip.id.toString()}>
                                                    {trip.title} ({formatDate(trip.departureDate)})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>السائق الأساسي</Label>
                                    <Select
                                        value={formData.primaryDriverId || "none"}
                                        onValueChange={(value) => setFormData({ ...formData, primaryDriverId: value === "none" ? "" : value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر السائق" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">بدون سائق</SelectItem>
                                            {drivers.map((driver) => (
                                                <SelectItem key={driver.id} value={driver.id.toString()}>
                                                    {driver.fullName}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>السائق الاحتياطي</Label>
                                    <Select
                                        value={formData.backupDriverId || "none"}
                                        onValueChange={(value) => setFormData({ ...formData, backupDriverId: value === "none" ? "" : value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر السائق" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">بدون سائق</SelectItem>
                                            {drivers.map((driver) => (
                                                <SelectItem key={driver.id} value={driver.id.toString()}>
                                                    {driver.fullName}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>من (موقع الانطلاق) *</Label>
                                    <Input
                                        value={formData.fromLocation}
                                        onChange={(e) => setFormData({ ...formData, fromLocation: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>إلى (وجهة الوصول) *</Label>
                                    <Input
                                        value={formData.toLocation}
                                        onChange={(e) => setFormData({ ...formData, toLocation: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>تاريخ المغادرة *</Label>
                                    <Input
                                        type="date"
                                        value={formData.departureDate}
                                        onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>وقت المغادرة</Label>
                                    <Input
                                        type="time"
                                        value={formData.departureTime}
                                        onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>تاريخ الوصول</Label>
                                    <Input
                                        type="date"
                                        value={formData.arrivalDate}
                                        onChange={(e) => setFormData({ ...formData, arrivalDate: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>وقت الوصول</Label>
                                    <Input
                                        type="time"
                                        value={formData.arrivalTime}
                                        onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>عدد المعتمرين</Label>
                                    <Input
                                        type="number"
                                        value={formData.pilgrimsCount}
                                        onChange={(e) => setFormData({ ...formData, pilgrimsCount: parseInt(e.target.value) || 0 })}
                                    />
                                </div>
                                <div>
                                    <Label>حالة الرحلة</Label>
                                    <Select
                                        value={formData.status}
                                        onValueChange={(value) => setFormData({ ...formData, status: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="scheduled">مجدولة</SelectItem>
                                            <SelectItem value="departed">منطلقة</SelectItem>
                                            <SelectItem value="completed">مكتملة</SelectItem>
                                            <SelectItem value="cancelled">ملغية</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="col-span-2">
                                    <Label>ملاحظات التشغيل</Label>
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
                                    {editingTrip ? "تحديث" : "إضافة"}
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
                                <TableHead className="text-right">خط السير</TableHead>
                                <TableHead className="text-right">التاريخ</TableHead>
                                <TableHead className="text-right">السائق</TableHead>
                                <TableHead className="text-right">المعتمرين</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">إجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {busTrips.map((trip) => (
                                <TableRow key={trip.id}>
                                    <TableCell className="font-medium">{getBusDetails(trip.busId)}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <span>{trip.fromLocation}</span>
                                            <span className="text-muted-foreground">→</span>
                                            <span>{trip.toLocation}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                            {formatDate(trip.departureDate)}
                                            {trip.departureTime && <span className="text-muted-foreground">({trip.departureTime})</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell>{getDriverName(trip.primaryDriverId)}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Users className="h-4 w-4 text-muted-foreground" />
                                            {trip.pilgrimsCount || 0}
                                        </div>
                                    </TableCell>
                                    <TableCell>{getStatusBadge(trip.status)}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(trip)}>
                                                <Edit2 className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-red-600"
                                                onClick={() => {
                                                    if (confirm("هل أنت متأكد من حذف هذه الرحلة؟")) {
                                                        deleteMutation.mutate(trip.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {busTrips.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                        لا توجد رحلات مسجلة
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
