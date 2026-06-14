import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Link } from "wouter";
import { StatsCard } from "@/components/admin/stats-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    Calendar,
    MessageSquare,
    Hotel,
    PlusCircle,
    ArrowRight,
    Loader2,
    Map,
    FileText
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminDashboard() {
    const { data: stats, isLoading } = useQuery({
        queryKey: ['admin-stats'],
        queryFn: api.admin.getStats,
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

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

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-bold font-serif text-primary">لوحة التحكم</h1>
                <p className="text-muted-foreground mt-2">مرحباً بك في لوحة التحكم</p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard
                    title="الرحلات المتاحة"
                    value={stats?.totalTrips || 0}
                    icon={Calendar}
                    iconColor="text-blue-600"
                    iconBgColor="bg-blue-100"
                />
                <StatsCard
                    title="الحجوزات هذا الشهر"
                    value={stats?.bookingsThisMonth || 0}
                    icon={Calendar}
                    iconColor="text-green-600"
                    iconBgColor="bg-green-100"
                />
                <StatsCard
                    title="رسائل جديدة"
                    value={stats?.unreadMessages || 0}
                    icon={MessageSquare}
                    iconColor="text-orange-600"
                    iconBgColor="bg-orange-100"
                />
                <StatsCard
                    title="الفنادق"
                    value={stats?.totalHotels || 0}
                    icon={Hotel}
                    iconColor="text-purple-600"
                    iconBgColor="bg-purple-100"
                />
                <StatsCard
                    title="المقالات"
                    value={stats?.totalPosts || 0}
                    icon={FileText}
                    iconColor="text-pink-600"
                    iconBgColor="bg-pink-100"
                    trend={{
                        value: `${stats?.publishedPosts || 0} منشور`,
                        isPositive: true
                    }}
                />
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <PlusCircle className="h-5 w-5" />
                        إجراءات سريعة
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                        <Button asChild className="h-auto py-4 flex-col gap-2">
                            <Link href="/admin/hero-sections">
                                <Map className="h-6 w-6" />
                                <span>إدارة الصفحة الرئيسية</span>
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
                            <Link href="/admin/bookings">
                                <Calendar className="h-6 w-6" />
                                <span>عرض الحجوزات</span>
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
                            <Link href="/admin/contacts">
                                <MessageSquare className="h-6 w-6" />
                                <span>الرسائل</span>
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Recent Bookings */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>أحدث الحجوزات</CardTitle>
                        <Button asChild variant="ghost" size="sm">
                            <Link href="/admin/bookings" className="flex items-center gap-1">
                                عرض الكل
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {stats?.recentBookings && stats.recentBookings.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>الاسم</TableHead>
                                        <TableHead>الهاتف</TableHead>
                                        <TableHead>الحالة</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {stats.recentBookings.map((booking: any) => (
                                        <TableRow key={booking.id}>
                                            <TableCell className="font-medium">{booking.customerName}</TableCell>
                                            <TableCell className="ltr text-left">{booking.phone}</TableCell>
                                            <TableCell>{getStatusBadge(booking.status)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                لا توجد حجوزات بعد
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Messages */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>أحدث الرسائل</CardTitle>
                        <Button asChild variant="ghost" size="sm">
                            <Link href="/admin/contacts" className="flex items-center gap-1">
                                عرض الكل
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {stats?.recentContacts && stats.recentContacts.length > 0 ? (
                            <div className="space-y-4">
                                {stats.recentContacts.map((contact: any) => (
                                    <div key={contact.id} className="border-b pb-3 last:border-0">
                                        <div className="flex items-start justify-between mb-1">
                                            <p className="font-medium">{contact.fullName}</p>
                                            {!contact.isRead && (
                                                <Badge className="bg-orange-100 text-orange-800">جديد</Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground line-clamp-1">{contact.subject}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {formatDate(contact.createdAt)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                لا توجد رسائل بعد
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
