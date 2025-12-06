import { useState } from "react";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Bus, LogOut, PlusCircle, Calendar as CalendarIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function AdminDashboard() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: api.bookings.getAll,
  });

  const { data: trips } = useQuery({
    queryKey: ['trips'],
    queryFn: api.trips.getAll,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'pending' | 'confirmed' | 'cancelled' }) =>
      api.bookings.updateStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      toast({
        title: "تم تحديث الحالة",
        description: `تم تغيير حالة الحجز رقم #${variables.id} بنجاح`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في التحديث",
        description: error.message || "حدث خطأ أثناء تحديث الحالة",
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: api.auth.logout,
    onSuccess: () => {
      localStorage.removeItem("isAdmin");
      setLocation("/admin/login");
    },
    onError: () => {
      localStorage.removeItem("isAdmin");
      setLocation("/admin/login");
    },
  });

  // Check auth
  if (localStorage.getItem("isAdmin") !== "true") {
    setLocation("/admin/login");
    return null;
  }

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const updateStatus = (id: number, newStatus: 'pending' | 'confirmed' | 'cancelled') => {
    updateStatusMutation.mutate({ id, status: newStatus });
  };

  const getTripName = (tripId: number) => {
    return trips?.find(t => t.id === tripId)?.title || "غير معروف";
  };

  return (
    <div className="min-h-screen bg-muted/30 font-sans" dir="rtl">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-md">
        <div className="container mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Bus className="w-6 h-6" />
            <h1 className="text-xl font-bold font-serif">لوحة تحكم قوافل الزائرين</h1>
          </div>
          <div className="flex items-center gap-4">
            <span>مرحباً، المشرف</span>
            <Button variant="destructive" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              خروج
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
            <TabsTrigger value="bookings">إدارة الحجوزات</TabsTrigger>
            <TabsTrigger value="add-trip">إضافة رحلة جديدة</TabsTrigger>
          </TabsList>

          <TabsContent value="bookings">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>جميع الحجوزات</CardTitle>
                <CardDescription>عرض وإدارة طلبات الحجز المقدمة من العملاء</CardDescription>
              </CardHeader>
              <CardContent>
                {bookingsLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل الحجوزات...</span>
                  </div>
                ) : !bookings || bookings.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">
                    <p className="text-lg">لا توجد حجوزات حالياً</p>
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right">رقم الحجز</TableHead>
                          <TableHead className="text-right">اسم العميل</TableHead>
                          <TableHead className="text-right">الرحلة</TableHead>
                          <TableHead className="text-right">رقم الجوال</TableHead>
                          <TableHead className="text-right">عدد الركاب</TableHead>
                          <TableHead className="text-right">الحالة</TableHead>
                          <TableHead className="text-right">تحديث الحالة</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell className="font-medium">#{booking.id}</TableCell>
                          <TableCell>{booking.customerName}</TableCell>
                          <TableCell className="max-w-[200px] truncate" title={getTripName(booking.tripId)}>
                            {getTripName(booking.tripId)}
                          </TableCell>
                          <TableCell>{booking.phone}</TableCell>
                          <TableCell>{booking.passengersCount}</TableCell>
                          <TableCell>
                            <Badge variant={
                              booking.status === 'confirmed' ? 'default' : 
                              booking.status === 'cancelled' ? 'destructive' : 'secondary'
                            }>
                              {booking.status === 'confirmed' ? 'مؤكد' : 
                               booking.status === 'cancelled' ? 'ملغي' : 'قيد الانتظار'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Select 
                              defaultValue={booking.status} 
                              onValueChange={(val) => updateStatus(booking.id, val as 'pending' | 'confirmed' | 'cancelled')}
                              disabled={updateStatusMutation.isPending}
                            >
                              <SelectTrigger className="w-[130px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">قيد الانتظار</SelectItem>
                                <SelectItem value="confirmed">تأكيد</SelectItem>
                                <SelectItem value="cancelled">إلغاء</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="add-trip">
            <Card className="max-w-2xl mx-auto border-none shadow-md">
              <CardHeader>
                <CardTitle>إضافة رحلة جديدة</CardTitle>
                <CardDescription>أدخل تفاصيل الرحلة الجديدة ليتم عرضها في الموقع</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>عنوان الرحلة</Label>
                    <Input placeholder="مثال: رحلة مكة المكرمة - نهاية الأسبوع" />
                  </div>
                  <div className="space-y-2">
                    <Label>تاريخ الرحلة</Label>
                    <div className="relative">
                      <Input type="date" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>مدينة المغادرة</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر المدينة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Abha">أبها</SelectItem>
                        <SelectItem value="Khamis Mushait">خميس مشيط</SelectItem>
                        <SelectItem value="Jazan">جازان</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>اسم الفندق</Label>
                    <Input placeholder="اسم الفندق" />
                  </div>
                  <div className="space-y-2">
                    <Label>السعر (ر.س)</Label>
                    <Input type="number" placeholder="0.00" />
                  </div>
                  <div className="space-y-2">
                    <Label>العدد المتاح</Label>
                    <Input type="number" placeholder="50" />
                  </div>
                </div>
                <div className="pt-4">
                  <Button className="w-full bg-primary hover:bg-primary/90 gap-2">
                    <PlusCircle className="w-4 h-4" />
                    إضافة الرحلة
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
