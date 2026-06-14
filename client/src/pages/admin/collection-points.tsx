import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Edit2, Trash2, MapPin, Clock, Users, Navigation, ExternalLink, Search } from "lucide-react";

interface Trip {
    id: number;
    title: string;
}

interface BusTrip {
    id: number;
    departureDate: string;
    fromLocation: string;
    toLocation: string;
}

interface CollectionPoint {
    id: number;
    tripId: number;
    busTripId: number | null;
    name: string;
    locationUrl: string | null;
    latitude: number | null;
    longitude: number | null;
    expectedTime: string | null;
    orderIndex: number;
    expectedPassengers: number;
    status: string;
    createdAt: string | null;
}

async function fetchCollectionPoints(): Promise<CollectionPoint[]> {
    const res = await fetch("/api/collection-points", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب نقاط التجمع");
    return res.json();
}

async function fetchTrips(): Promise<Trip[]> {
    const res = await fetch("/api/trips", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الرحلات");
    return res.json();
}

async function fetchBusTrips(): Promise<BusTrip[]> {
    const res = await fetch("/api/bus-trips", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب رحلات الباص");
    return res.json();
}

export default function CollectionPoints() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingPoint, setEditingPoint] = useState<CollectionPoint | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [formData, setFormData] = useState({
        tripId: "",
        busTripId: "",
        name: "",
        locationUrl: "",
        latitude: "",
        longitude: "",
        expectedTime: "",
        orderIndex: "0",
        expectedPassengers: "0",
        status: "pending",
    });

    const { data: points = [], isLoading } = useQuery({
        queryKey: ["collection-points"],
        queryFn: fetchCollectionPoints,
    });

    const { data: trips = [] } = useQuery({
        queryKey: ["trips"],
        queryFn: fetchTrips,
    });

    const { data: busTrips = [] } = useQuery({
        queryKey: ["bus-trips"],
        queryFn: fetchBusTrips,
    });

    const createMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch("/api/collection-points", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...data,
                    tripId: parseInt(data.tripId),
                    busTripId: data.busTripId ? parseInt(data.busTripId) : null,
                    latitude: data.latitude ? parseFloat(data.latitude) : null,
                    longitude: data.longitude ? parseFloat(data.longitude) : null,
                    orderIndex: parseInt(data.orderIndex),
                    expectedPassengers: parseInt(data.expectedPassengers),
                }),
            });
            if (!res.ok) throw new Error("فشل في إنشاء نقطة التجمع");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["collection-points"] });
            toast({ title: "تم إنشاء نقطة التجمع بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: any }) => {
            const res = await fetch(`/api/collection-points/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...data,
                    tripId: parseInt(data.tripId),
                    busTripId: data.busTripId ? parseInt(data.busTripId) : null,
                    latitude: data.latitude ? parseFloat(data.latitude) : null,
                    longitude: data.longitude ? parseFloat(data.longitude) : null,
                    orderIndex: parseInt(data.orderIndex),
                    expectedPassengers: parseInt(data.expectedPassengers),
                }),
            });
            if (!res.ok) throw new Error("فشل في تحديث نقطة التجمع");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["collection-points"] });
            toast({ title: "تم تحديث نقطة التجمع بنجاح" });
            resetForm();
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            const res = await fetch(`/api/collection-points/${id}`, {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok) throw new Error("فشل في حذف نقطة التجمع");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["collection-points"] });
            toast({ title: "تم حذف نقطة التجمع بنجاح" });
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        },
    });

    const resetForm = () => {
        setFormData({
            tripId: "",
            busTripId: "",
            name: "",
            locationUrl: "",
            latitude: "",
            longitude: "",
            expectedTime: "",
            orderIndex: "0",
            expectedPassengers: "0",
            status: "pending",
        });
        setEditingPoint(null);
        setIsDialogOpen(false);
    };

    const handleEdit = (point: CollectionPoint) => {
        setEditingPoint(point);
        setFormData({
            tripId: point.tripId.toString(),
            busTripId: point.busTripId?.toString() || "",
            name: point.name,
            locationUrl: point.locationUrl || "",
            latitude: point.latitude?.toString() || "",
            longitude: point.longitude?.toString() || "",
            expectedTime: point.expectedTime || "",
            orderIndex: point.orderIndex.toString(),
            expectedPassengers: point.expectedPassengers.toString(),
            status: point.status,
        });
        setIsDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingPoint) {
            updateMutation.mutate({ id: editingPoint.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const getTripTitle = (tripId: number) => {
        const trip = trips.find((t) => t.id === tripId);
        return trip?.title || "-";
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "completed":
                return <Badge className="bg-green-100 text-green-800">مكتمل</Badge>;
            case "in_progress":
                return <Badge className="bg-blue-100 text-blue-800">جاري</Badge>;
            default:
                return <Badge className="bg-gray-100 text-gray-800">قيد الانتظار</Badge>;
        }
    };

    const filteredPoints = points.filter(point =>
        point.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <MapPin className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">نقاط التجمع</h1>
                        <p className="text-sm text-muted-foreground">إدارة نقاط تجمع المعتمرين</p>
                    </div>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => resetForm()} className="gap-2">
                            <Plus className="h-4 w-4" />
                            إضافة نقطة
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{editingPoint ? "تعديل نقطة التجمع" : "إضافة نقطة تجمع"}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <Label>اسم النقطة *</Label>
                                    <Input
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="مثال: موقف البلد"
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>الرحلة *</Label>
                                    <Select
                                        value={formData.tripId}
                                        onValueChange={(value) => setFormData({ ...formData, tripId: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر الرحلة" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {trips.map((trip) => (
                                                <SelectItem key={trip.id} value={trip.id.toString()}>
                                                    {trip.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>رحلة الباص</Label>
                                    <Select
                                        value={formData.busTripId || "none"}
                                        onValueChange={(value) => setFormData({ ...formData, busTripId: value === "none" ? "" : value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر رحلة الباص" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">بدون</SelectItem>
                                            {busTrips.map((bt) => (
                                                <SelectItem key={bt.id} value={bt.id.toString()}>
                                                    {bt.fromLocation} → {bt.toLocation} ({bt.departureDate})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="col-span-2">
                                    <Label>رابط الموقع (Google Maps)</Label>
                                    <Input
                                        value={formData.locationUrl}
                                        onChange={(e) => setFormData({ ...formData, locationUrl: e.target.value })}
                                        placeholder="https://maps.google.com/..."
                                    />
                                </div>
                                <div>
                                    <Label>خط العرض</Label>
                                    <Input
                                        type="number"
                                        step="any"
                                        value={formData.latitude}
                                        onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                                        placeholder="24.7136"
                                    />
                                </div>
                                <div>
                                    <Label>خط الطول</Label>
                                    <Input
                                        type="number"
                                        step="any"
                                        value={formData.longitude}
                                        onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                                        placeholder="46.6753"
                                    />
                                </div>
                                <div>
                                    <Label>الوقت المتوقع</Label>
                                    <Input
                                        type="time"
                                        value={formData.expectedTime}
                                        onChange={(e) => setFormData({ ...formData, expectedTime: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>ترتيب النقطة</Label>
                                    <Input
                                        type="number"
                                        value={formData.orderIndex}
                                        onChange={(e) => setFormData({ ...formData, orderIndex: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>عدد الركاب المتوقع</Label>
                                    <Input
                                        type="number"
                                        value={formData.expectedPassengers}
                                        onChange={(e) => setFormData({ ...formData, expectedPassengers: e.target.value })}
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
                                            <SelectItem value="pending">قيد الانتظار</SelectItem>
                                            <SelectItem value="in_progress">جاري</SelectItem>
                                            <SelectItem value="completed">مكتمل</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <Button type="button" variant="outline" onClick={resetForm}>
                                    إلغاء
                                </Button>
                                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                                    {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                                    {editingPoint ? "تحديث" : "إضافة"}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-blue-600">إجمالي النقاط</p>
                            <p className="text-2xl font-bold text-blue-700">{points.length}</p>
                        </div>
                        <MapPin className="h-8 w-8 text-blue-400" />
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-green-50 to-green-100">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-green-600">مكتمل</p>
                            <p className="text-2xl font-bold text-green-700">{points.filter(p => p.status === "completed").length}</p>
                        </div>
                        <Navigation className="h-8 w-8 text-green-400" />
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-orange-50 to-orange-100">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-orange-600">إجمالي الركاب المتوقع</p>
                            <p className="text-2xl font-bold text-orange-700">{points.reduce((sum, p) => sum + p.expectedPassengers, 0)}</p>
                        </div>
                        <Users className="h-8 w-8 text-orange-400" />
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="p-4">
                    <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="ابحث بالاسم..."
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
                                <TableHead className="text-right w-12">#</TableHead>
                                <TableHead className="text-right">اسم النقطة</TableHead>
                                <TableHead className="text-right">الرحلة</TableHead>
                                <TableHead className="text-right">الوقت</TableHead>
                                <TableHead className="text-right">الركاب</TableHead>
                                <TableHead className="text-right">الموقع</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">إجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredPoints.map((point) => (
                                <TableRow key={point.id}>
                                    <TableCell className="font-bold text-primary">{point.orderIndex}</TableCell>
                                    <TableCell className="font-medium">{point.name}</TableCell>
                                    <TableCell>{getTripTitle(point.tripId)}</TableCell>
                                    <TableCell>
                                        {point.expectedTime && (
                                            <div className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {point.expectedTime}
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{point.expectedPassengers}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        {point.locationUrl && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => window.open(point.locationUrl!, '_blank')}
                                            >
                                                <ExternalLink className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </TableCell>
                                    <TableCell>{getStatusBadge(point.status)}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(point)}>
                                                <Edit2 className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-red-600"
                                                onClick={() => {
                                                    if (confirm("هل أنت متأكد من حذف هذه النقطة؟")) {
                                                        deleteMutation.mutate(point.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {points.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                        لا توجد نقاط تجمع مسجلة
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
