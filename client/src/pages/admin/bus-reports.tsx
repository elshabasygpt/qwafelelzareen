import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, BarChart3, Bus, Users, Receipt, Calendar, AlertTriangle, TrendingUp } from "lucide-react";
import { formatDate } from "@/utils/formatDate";

interface BusData {
    id: number;
    companyId: number | null;
    busNumber: string;
    plateNumber: string;
    seatsCount: number;
    status: string;
}

interface DriverData {
    id: number;
    fullName: string;
    residencyExpiry: string | null;
    licenseExpiry: string | null;
    status: string;
}

interface BusTripData {
    id: number;
    busId: number;
    departureDate: string;
    status: string;
    pilgrimsCount: number | null;
}

interface BusRentalData {
    id: number;
    busId: number;
    rentalAmount: number;
    paidAmount: number | null;
    paymentStatus: string;
    dueDate: string | null;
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

async function fetchBusTrips(): Promise<BusTripData[]> {
    const res = await fetch("/api/bus-trips", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الرحلات");
    return res.json();
}

async function fetchRentals(): Promise<BusRentalData[]> {
    const res = await fetch("/api/bus-rentals", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب العقود");
    return res.json();
}

export default function BusReports() {
    const { data: buses = [], isLoading: busesLoading } = useQuery({
        queryKey: ["buses"],
        queryFn: fetchBuses,
    });

    const { data: drivers = [], isLoading: driversLoading } = useQuery({
        queryKey: ["drivers"],
        queryFn: fetchDrivers,
    });

    const { data: trips = [], isLoading: tripsLoading } = useQuery({
        queryKey: ["bus-trips"],
        queryFn: fetchBusTrips,
    });

    const { data: rentals = [], isLoading: rentalsLoading } = useQuery({
        queryKey: ["bus-rentals"],
        queryFn: fetchRentals,
    });

    const isLoading = busesLoading || driversLoading || tripsLoading || rentalsLoading;

    // Bus Stats
    const availableBuses = buses.filter(b => b.status === "available").length;
    const inUseBuses = buses.filter(b => b.status === "in_use").length;
    const outOfServiceBuses = buses.filter(b => b.status === "out_of_service").length;

    // Driver Stats
    const activeDrivers = drivers.filter(d => d.status === "active").length;
    const isExpired = (date: string | null) => date ? new Date(date) < new Date() : false;
    const isExpiringSoon = (date: string | null) => {
        if (!date) return false;
        const expiryDate = new Date(date);
        const today = new Date();
        const diffDays = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays <= 30 && diffDays >= 0;
    };
    const driversWithExpiredDocs = drivers.filter(d => isExpired(d.residencyExpiry) || isExpired(d.licenseExpiry)).length;
    const driversWithExpiringSoonDocs = drivers.filter(d =>
        !isExpired(d.residencyExpiry) && !isExpired(d.licenseExpiry) &&
        (isExpiringSoon(d.residencyExpiry) || isExpiringSoon(d.licenseExpiry))
    ).length;

    // Trip Stats
    const scheduledTrips = trips.filter(t => t.status === "scheduled").length;
    const completedTrips = trips.filter(t => t.status === "completed").length;
    const totalPilgrims = trips.reduce((sum, t) => sum + (t.pilgrimsCount || 0), 0);

    // Get trips per bus
    const tripsPerBus = buses.map(bus => ({
        bus,
        tripCount: trips.filter(t => t.busId === bus.id).length,
        totalPilgrims: trips.filter(t => t.busId === bus.id).reduce((sum, t) => sum + (t.pilgrimsCount || 0), 0),
    })).sort((a, b) => b.tripCount - a.tripCount);

    // Financial Stats
    const totalRentalAmount = rentals.reduce((sum, r) => sum + r.rentalAmount, 0);
    const totalPaidAmount = rentals.reduce((sum, r) => sum + (r.paidAmount || 0), 0);
    const unpaidAmount = totalRentalAmount - totalPaidAmount;
    const paidRentals = rentals.filter(r => r.paymentStatus === "paid").length;
    const unpaidRentals = rentals.filter(r => r.paymentStatus === "unpaid").length;
    const overdueRentals = rentals.filter(r => r.paymentStatus !== 'paid' && r.dueDate && new Date(r.dueDate) < new Date()).length;

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <BarChart3 className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold">تقارير النقل</h1>
            </div>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
                    <TabsTrigger value="buses">الباصات</TabsTrigger>
                    <TabsTrigger value="drivers">السائقين</TabsTrigger>
                    <TabsTrigger value="financial">التقارير المالية</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <Bus className="h-8 w-8 text-blue-600" />
                                    <div>
                                        <div className="text-3xl font-bold text-blue-700">{buses.length}</div>
                                        <p className="text-sm text-blue-600">إجمالي الباصات</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <Users className="h-8 w-8 text-green-600" />
                                    <div>
                                        <div className="text-3xl font-bold text-green-700">{activeDrivers}</div>
                                        <p className="text-sm text-green-600">سائقين نشطين</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <Calendar className="h-8 w-8 text-purple-600" />
                                    <div>
                                        <div className="text-3xl font-bold text-purple-700">{completedTrips}</div>
                                        <p className="text-sm text-purple-600">رحلات مكتملة</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <TrendingUp className="h-8 w-8 text-amber-600" />
                                    <div>
                                        <div className="text-3xl font-bold text-amber-700">{totalPilgrims}</div>
                                        <p className="text-sm text-amber-600">معتمر تم نقلهم</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Alerts Section */}
                    {(driversWithExpiredDocs > 0 || driversWithExpiringSoonDocs > 0 || overdueRentals > 0) && (
                        <Card className="border-yellow-200 bg-yellow-50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-yellow-800">
                                    <AlertTriangle className="h-5 w-5" />
                                    تنبيهات تحتاج انتباه
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {driversWithExpiredDocs > 0 && (
                                    <div className="flex items-center gap-2">
                                        <Badge className="bg-red-100 text-red-800">{driversWithExpiredDocs}</Badge>
                                        <span>سائقين بوثائق منتهية الصلاحية</span>
                                    </div>
                                )}
                                {driversWithExpiringSoonDocs > 0 && (
                                    <div className="flex items-center gap-2">
                                        <Badge className="bg-yellow-100 text-yellow-800">{driversWithExpiringSoonDocs}</Badge>
                                        <span>سائقين بوثائق قاربة على الانتهاء</span>
                                    </div>
                                )}
                                {overdueRentals > 0 && (
                                    <div className="flex items-center gap-2">
                                        <Badge className="bg-red-100 text-red-800">{overdueRentals}</Badge>
                                        <span>عقود تأجير متأخرة الدفع</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>

                {/* Buses Tab */}
                <TabsContent value="buses" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <div className="text-4xl font-bold text-green-600">{availableBuses}</div>
                                <p className="text-muted-foreground">متاح</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <div className="text-4xl font-bold text-blue-600">{inUseBuses}</div>
                                <p className="text-muted-foreground">مستخدم</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <div className="text-4xl font-bold text-red-600">{outOfServiceBuses}</div>
                                <p className="text-muted-foreground">خارج الخدمة</p>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>رحلات الباصات</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="text-right">الباص</TableHead>
                                        <TableHead className="text-right">عدد الرحلات</TableHead>
                                        <TableHead className="text-right">إجمالي المعتمرين</TableHead>
                                        <TableHead className="text-right">الحالة</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {tripsPerBus.slice(0, 10).map(({ bus, tripCount, totalPilgrims }) => (
                                        <TableRow key={bus.id}>
                                            <TableCell className="font-medium">{bus.busNumber} ({bus.plateNumber})</TableCell>
                                            <TableCell>{tripCount}</TableCell>
                                            <TableCell>{totalPilgrims}</TableCell>
                                            <TableCell>
                                                <Badge variant={bus.status === "available" ? "default" : bus.status === "in_use" ? "secondary" : "destructive"}>
                                                    {bus.status === "available" ? "متاح" : bus.status === "in_use" ? "مستخدم" : "خارج الخدمة"}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Drivers Tab */}
                <TabsContent value="drivers" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <div className="text-4xl font-bold text-green-600">{activeDrivers}</div>
                                <p className="text-muted-foreground">نشط</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <div className="text-4xl font-bold text-yellow-600">{driversWithExpiringSoonDocs}</div>
                                <p className="text-muted-foreground">وثائق قاربة</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <div className="text-4xl font-bold text-red-600">{driversWithExpiredDocs}</div>
                                <p className="text-muted-foreground">وثائق منتهية</p>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>السائقين بوثائق تحتاج تجديد</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="text-right">الاسم</TableHead>
                                        <TableHead className="text-right">انتهاء الإقامة</TableHead>
                                        <TableHead className="text-right">انتهاء الرخصة</TableHead>
                                        <TableHead className="text-right">الحالة</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {drivers
                                        .filter(d => isExpired(d.residencyExpiry) || isExpired(d.licenseExpiry) || isExpiringSoon(d.residencyExpiry) || isExpiringSoon(d.licenseExpiry))
                                        .map((driver) => (
                                            <TableRow key={driver.id} className={isExpired(driver.residencyExpiry) || isExpired(driver.licenseExpiry) ? "bg-red-50" : "bg-yellow-50"}>
                                                <TableCell className="font-medium">{driver.fullName}</TableCell>
                                                <TableCell>
                                                    {driver.residencyExpiry ? formatDate(driver.residencyExpiry) : "-"}
                                                    {isExpired(driver.residencyExpiry) && <Badge className="mr-2 bg-red-100 text-red-800">منتهي</Badge>}
                                                    {!isExpired(driver.residencyExpiry) && isExpiringSoon(driver.residencyExpiry) && <Badge className="mr-2 bg-yellow-100 text-yellow-800">قارب</Badge>}
                                                </TableCell>
                                                <TableCell>
                                                    {driver.licenseExpiry ? formatDate(driver.licenseExpiry) : "-"}
                                                    {isExpired(driver.licenseExpiry) && <Badge className="mr-2 bg-red-100 text-red-800">منتهي</Badge>}
                                                    {!isExpired(driver.licenseExpiry) && isExpiringSoon(driver.licenseExpiry) && <Badge className="mr-2 bg-yellow-100 text-yellow-800">قارب</Badge>}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={driver.status === "active" ? "default" : "secondary"}>
                                                        {driver.status === "active" ? "نشط" : "غير نشط"}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    {drivers.filter(d => isExpired(d.residencyExpiry) || isExpired(d.licenseExpiry) || isExpiringSoon(d.residencyExpiry) || isExpiringSoon(d.licenseExpiry)).length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                                جميع الوثائق سارية
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Financial Tab */}
                <TabsContent value="financial" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                            <CardContent className="pt-6">
                                <div className="text-2xl font-bold text-blue-700">{totalRentalAmount.toLocaleString()} ر.س</div>
                                <p className="text-sm text-blue-600">إجمالي المستحقات</p>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                            <CardContent className="pt-6">
                                <div className="text-2xl font-bold text-green-700">{totalPaidAmount.toLocaleString()} ر.س</div>
                                <p className="text-sm text-green-600">المدفوع</p>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                            <CardContent className="pt-6">
                                <div className="text-2xl font-bold text-red-700">{unpaidAmount.toLocaleString()} ر.س</div>
                                <p className="text-sm text-red-600">المتبقي</p>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
                            <CardContent className="pt-6">
                                <div className="text-2xl font-bold text-amber-700">{rentals.length}</div>
                                <p className="text-sm text-amber-600">إجمالي العقود</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <div className="text-4xl font-bold text-green-600">{paidRentals}</div>
                                <p className="text-muted-foreground">عقود مدفوعة</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <div className="text-4xl font-bold text-red-600">{unpaidRentals}</div>
                                <p className="text-muted-foreground">عقود غير مدفوعة</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <div className="text-4xl font-bold text-orange-600">{overdueRentals}</div>
                                <p className="text-muted-foreground">متأخرة الدفع</p>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
