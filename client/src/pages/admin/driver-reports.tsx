import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    Loader2, BarChart3, Users, Bus, MapPin, AlertCircle,
    CheckCircle, XCircle, Clock, TrendingUp, FileSpreadsheet, FileText,
    Calendar, Navigation
} from "lucide-react";
import { exportToExcel, exportToPDF } from "@/utils/export-utils";
import { useToast } from "@/hooks/use-toast";

interface DriverStats {
    totalDrivers: number;
    activeDrivers: number;
    totalTrips: number;
    completedTrips: number;
    totalCollectionPoints: number;
    totalAlerts: number;
    pendingAlerts: number;
    resolvedAlerts: number;
    totalBoardings: number;
    boardedCount: number;
    absentCount: number;
}

interface AlertSummary {
    type: string;
    count: number;
}

interface TripSummary {
    id: number;
    busNumber: string;
    departureDate: string;
    fromLocation: string;
    toLocation: string;
    expectedPassengers: number;
    actualBoarded: number;
    absentCount: number;
}

async function fetchDriverStats(): Promise<DriverStats> {
    const res = await fetch("/api/driver-reports/stats", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الإحصائيات");
    return res.json();
}

async function fetchAlertSummary(): Promise<AlertSummary[]> {
    const res = await fetch("/api/driver-reports/alerts-summary", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب ملخص البلاغات");
    return res.json();
}

async function fetchTripSummary(): Promise<TripSummary[]> {
    const res = await fetch("/api/driver-reports/trips-summary", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب ملخص الرحلات");
    return res.json();
}

export default function DriverReports() {
    const { toast } = useToast();
    const [reportType, setReportType] = useState("overview");

    const { data: stats, isLoading: statsLoading } = useQuery({
        queryKey: ["driver-stats"],
        queryFn: fetchDriverStats,
    });

    const { data: alertSummary = [], isLoading: alertsLoading } = useQuery({
        queryKey: ["alert-summary"],
        queryFn: fetchAlertSummary,
    });

    const { data: tripSummary = [], isLoading: tripsLoading } = useQuery({
        queryKey: ["trip-summary"],
        queryFn: fetchTripSummary,
    });

    const isLoading = statsLoading || alertsLoading || tripsLoading;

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

    const handleExportExcel = () => {
        try {
            if (reportType === "trips" && tripSummary.length > 0) {
                exportToExcel({
                    filename: 'driver-trips-report',
                    title: 'تقرير رحلات السائقين',
                    columns: [
                        { header: 'رقم الباص', key: 'busNumber', width: 15 },
                        { header: 'التاريخ', key: 'departureDate', width: 15 },
                        { header: 'من', key: 'fromLocation', width: 20 },
                        { header: 'إلى', key: 'toLocation', width: 20 },
                        { header: 'المتوقع', key: 'expectedPassengers', width: 12 },
                        { header: 'الفعلي', key: 'actualBoarded', width: 12 },
                        { header: 'غائب', key: 'absentCount', width: 12 },
                    ],
                    data: tripSummary,
                });
                toast({ title: "تم تصدير Excel بنجاح" });
            }
        } catch (error: any) {
            toast({ title: "خطأ", description: error.message, variant: "destructive" });
        }
    };

    const handleExportPDF = async () => {
        try {
            if (reportType === "trips" && tripSummary.length > 0) {
                await exportToPDF({
                    filename: 'driver-trips-report',
                    title: 'تقرير رحلات السائقين',
                    columns: [
                        { header: 'الباص', key: 'busNumber' },
                        { header: 'التاريخ', key: 'departureDate' },
                        { header: 'من', key: 'fromLocation' },
                        { header: 'إلى', key: 'toLocation' },
                        { header: 'المتوقع', key: 'expectedPassengers' },
                        { header: 'الفعلي', key: 'actualBoarded' },
                    ],
                    data: tripSummary,
                });
                toast({ title: "تم تصدير PDF بنجاح" });
            }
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

    const boardingRate = stats ? Math.round((stats.boardedCount / Math.max(stats.totalBoardings, 1)) * 100) : 0;
    const tripCompletionRate = stats ? Math.round((stats.completedTrips / Math.max(stats.totalTrips, 1)) * 100) : 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                        <BarChart3 className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">تقارير السائقين</h1>
                        <p className="text-sm text-muted-foreground">إحصائيات ومؤشرات الأداء</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Select value={reportType} onValueChange={setReportType}>
                        <SelectTrigger className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="overview">نظرة عامة</SelectItem>
                            <SelectItem value="trips">الرحلات</SelectItem>
                            <SelectItem value="alerts">البلاغات</SelectItem>
                        </SelectContent>
                    </Select>
                    {reportType === "trips" && (
                        <>
                            <Button variant="outline" size="sm" onClick={handleExportExcel} className="gap-2">
                                <FileSpreadsheet className="h-4 w-4" />
                                Excel
                            </Button>
                            <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-2">
                                <FileText className="h-4 w-4" />
                                PDF
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {reportType === "overview" && (
                <>
                    {/* Main Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
                            <CardContent className="p-5">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-blue-600 font-medium">السائقين النشطين</p>
                                        <p className="text-3xl font-bold text-blue-700">{stats?.activeDrivers || 0}</p>
                                        <p className="text-xs text-blue-500">من {stats?.totalDrivers || 0} سائق</p>
                                    </div>
                                    <div className="p-3 bg-blue-200 rounded-full">
                                        <Users className="h-6 w-6 text-blue-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-green-50 to-green-100">
                            <CardContent className="p-5">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-green-600 font-medium">نسبة الصعود</p>
                                        <p className="text-3xl font-bold text-green-700">{boardingRate}%</p>
                                        <p className="text-xs text-green-500">{stats?.boardedCount || 0} من {stats?.totalBoardings || 0}</p>
                                    </div>
                                    <div className="p-3 bg-green-200 rounded-full">
                                        <TrendingUp className="h-6 w-6 text-green-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
                            <CardContent className="p-5">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-purple-600 font-medium">نقاط التجمع</p>
                                        <p className="text-3xl font-bold text-purple-700">{stats?.totalCollectionPoints || 0}</p>
                                        <p className="text-xs text-purple-500">نقطة مسجلة</p>
                                    </div>
                                    <div className="p-3 bg-purple-200 rounded-full">
                                        <MapPin className="h-6 w-6 text-purple-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-orange-50 to-orange-100">
                            <CardContent className="p-5">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-orange-600 font-medium">البلاغات المعلقة</p>
                                        <p className="text-3xl font-bold text-orange-700">{stats?.pendingAlerts || 0}</p>
                                        <p className="text-xs text-orange-500">تحتاج مراجعة</p>
                                    </div>
                                    <div className="p-3 bg-orange-200 rounded-full">
                                        <AlertCircle className="h-6 w-6 text-orange-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Secondary Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Bus className="h-4 w-4" />
                                    الرحلات
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-2xl font-bold">{stats?.completedTrips || 0}</p>
                                        <p className="text-sm text-muted-foreground">مكتملة</p>
                                    </div>
                                    <div className="text-left">
                                        <p className="text-2xl font-bold text-muted-foreground">{stats?.totalTrips || 0}</p>
                                        <p className="text-sm text-muted-foreground">إجمالي</p>
                                    </div>
                                </div>
                                <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-primary rounded-full transition-all"
                                        style={{ width: `${tripCompletionRate}%` }}
                                    />
                                </div>
                                <p className="text-xs text-center text-muted-foreground mt-1">{tripCompletionRate}% نسبة الإنجاز</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                    حالة الصعود
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full bg-green-500"></span>
                                            صعدوا
                                        </span>
                                        <span className="font-bold">{stats?.boardedCount || 0}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full bg-red-500"></span>
                                            غائبون
                                        </span>
                                        <span className="font-bold">{stats?.absentCount || 0}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-orange-500" />
                                    البلاغات
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm flex items-center gap-2">
                                            <Clock className="h-3 w-3 text-yellow-500" />
                                            معلقة
                                        </span>
                                        <Badge className="bg-yellow-100 text-yellow-700">{stats?.pendingAlerts || 0}</Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm flex items-center gap-2">
                                            <CheckCircle className="h-3 w-3 text-green-500" />
                                            تمت معالجتها
                                        </span>
                                        <Badge className="bg-green-100 text-green-700">{stats?.resolvedAlerts || 0}</Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </>
            )}

            {reportType === "alerts" && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5" />
                            ملخص البلاغات حسب النوع
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-right">نوع البلاغ</TableHead>
                                    <TableHead className="text-right">العدد</TableHead>
                                    <TableHead className="text-right">النسبة</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {alertSummary.map((alert) => {
                                    const total = alertSummary.reduce((sum, a) => sum + a.count, 0);
                                    const percentage = total > 0 ? Math.round((alert.count / total) * 100) : 0;
                                    return (
                                        <TableRow key={alert.type}>
                                            <TableCell className="font-medium">{getAlertTypeLabel(alert.type)}</TableCell>
                                            <TableCell>{alert.count}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-orange-500 rounded-full"
                                                            style={{ width: `${percentage}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-sm">{percentage}%</span>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                                {alertSummary.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                                            لا توجد بلاغات
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}

            {reportType === "trips" && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Bus className="h-5 w-5" />
                            تقرير الرحلات والركاب
                        </CardTitle>
                        <CardDescription>مقارنة بين الركاب المتوقعين والفعليين</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-right">الباص</TableHead>
                                    <TableHead className="text-right">التاريخ</TableHead>
                                    <TableHead className="text-right">المسار</TableHead>
                                    <TableHead className="text-right">متوقع</TableHead>
                                    <TableHead className="text-right">صعد</TableHead>
                                    <TableHead className="text-right">غائب</TableHead>
                                    <TableHead className="text-right">النسبة</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tripSummary.map((trip) => {
                                    const rate = trip.expectedPassengers > 0
                                        ? Math.round((trip.actualBoarded / trip.expectedPassengers) * 100)
                                        : 0;
                                    return (
                                        <TableRow key={trip.id}>
                                            <TableCell className="font-medium">{trip.busNumber}</TableCell>
                                            <TableCell>{trip.departureDate}</TableCell>
                                            <TableCell className="text-sm">{trip.fromLocation} ← {trip.toLocation}</TableCell>
                                            <TableCell>{trip.expectedPassengers}</TableCell>
                                            <TableCell className="text-green-600 font-medium">{trip.actualBoarded}</TableCell>
                                            <TableCell className="text-red-600">{trip.absentCount}</TableCell>
                                            <TableCell>
                                                <Badge className={rate >= 80 ? "bg-green-100 text-green-700" : rate >= 50 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}>
                                                    {rate}%
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                                {tripSummary.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            لا توجد رحلات
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
