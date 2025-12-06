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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Bus, LogOut, PlusCircle, Loader2, Trash2, Pencil, Mail, MapPin, Calendar, Users, Hotel, DollarSign, Upload, Link, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type Trip = {
  id: number;
  title: string;
  date: string;
  departureCity: string;
  hotelName: string;
  price: string;
  capacity: number;
  image: string;
  daysCount: number;
  gatheringLocationUrl: string | null;
  hotelLocationUrl: string | null;
};

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [tripForm, setTripForm] = useState({
    title: "",
    date: "",
    departureCity: "",
    hotelName: "",
    price: "",
    capacity: "",
    image: "/placeholder-trip.jpg",
    daysCount: "3",
    gatheringLocationUrl: "",
    hotelLocationUrl: "",
  });
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<{ type: string; id: number } | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingEditImage, setUploadingEditImage] = useState(false);

  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: api.bookings.getAll,
  });

  const { data: trips, isLoading: tripsLoading } = useQuery({
    queryKey: ['trips'],
    queryFn: api.trips.getAll,
  });

  const { data: contacts, isLoading: contactsLoading } = useQuery({
    queryKey: ['admin-contacts'],
    queryFn: api.contacts.getAll,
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

  const createTripMutation = useMutation({
    mutationFn: api.trips.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast({ title: "تمت إضافة الرحلة بنجاح" });
      setTripForm({ title: "", date: "", departureCity: "", hotelName: "", price: "", capacity: "", image: "/placeholder-trip.jpg", daysCount: "3", gatheringLocationUrl: "", hotelLocationUrl: "" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في إضافة الرحلة", description: error.message, variant: "destructive" });
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (isEdit) {
      setUploadingEditImage(true);
    } else {
      setUploadingImage(true);
    }
    
    try {
      const result = await api.upload(file);
      if (isEdit && editingTrip) {
        setEditingTrip({ ...editingTrip, image: result.url });
      } else {
        setTripForm({ ...tripForm, image: result.url });
      }
      toast({ title: "تم رفع الصورة بنجاح" });
    } catch (error: any) {
      toast({ title: "خطأ في رفع الصورة", description: error.message, variant: "destructive" });
    } finally {
      if (isEdit) {
        setUploadingEditImage(false);
      } else {
        setUploadingImage(false);
      }
    }
  };

  const updateTripMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Trip> }) => api.trips.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast({ title: "تم تحديث الرحلة بنجاح" });
      setEditingTrip(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في تحديث الرحلة", description: error.message, variant: "destructive" });
    },
  });

  const deleteTripMutation = useMutation({
    mutationFn: api.trips.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast({ title: "تم حذف الرحلة بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الرحلة", description: error.message, variant: "destructive" });
    },
  });

  const deleteBookingMutation = useMutation({
    mutationFn: api.bookings.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      toast({ title: "تم حذف الحجز بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الحجز", description: error.message, variant: "destructive" });
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: api.contacts.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
      toast({ title: "تم حذف الرسالة بنجاح" });
      setDeleteConfirmId(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ في حذف الرسالة", description: error.message, variant: "destructive" });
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

  const handleCreateTrip = () => {
    if (!tripForm.title || !tripForm.date || !tripForm.departureCity || !tripForm.hotelName || !tripForm.price || !tripForm.capacity || !tripForm.daysCount) {
      toast({ title: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
      return;
    }
    createTripMutation.mutate({
      title: tripForm.title,
      date: tripForm.date,
      departureCity: tripForm.departureCity,
      hotelName: tripForm.hotelName,
      price: tripForm.price,
      capacity: parseInt(tripForm.capacity),
      image: tripForm.image || "/placeholder-trip.jpg",
      daysCount: parseInt(tripForm.daysCount),
      gatheringLocationUrl: tripForm.gatheringLocationUrl || undefined,
      hotelLocationUrl: tripForm.hotelLocationUrl || undefined,
    });
  };

  const handleUpdateTrip = () => {
    if (!editingTrip) return;
    updateTripMutation.mutate({
      id: editingTrip.id,
      data: {
        title: editingTrip.title,
        date: editingTrip.date,
        departureCity: editingTrip.departureCity,
        hotelName: editingTrip.hotelName,
        price: editingTrip.price,
        capacity: editingTrip.capacity,
        image: editingTrip.image,
        daysCount: editingTrip.daysCount,
        gatheringLocationUrl: editingTrip.gatheringLocationUrl,
        hotelLocationUrl: editingTrip.hotelLocationUrl,
      },
    });
  };

  const handleDelete = () => {
    if (!deleteConfirmId) return;
    if (deleteConfirmId.type === 'trip') {
      deleteTripMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'booking') {
      deleteBookingMutation.mutate(deleteConfirmId.id);
    } else if (deleteConfirmId.type === 'contact') {
      deleteContactMutation.mutate(deleteConfirmId.id);
    }
  };

  const getCityName = (city: string) => {
    const cities: Record<string, string> = {
      'Abha': 'أبها',
      'Khamis Mushait': 'خميس مشيط',
      'Jazan': 'جازان',
    };
    return cities[city] || city;
  };

  return (
    <div className="min-h-screen bg-muted/30 font-sans" dir="rtl">
      <header className="bg-primary text-primary-foreground shadow-md">
        <div className="container mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Bus className="w-6 h-6" />
            <h1 className="text-xl font-bold font-serif">لوحة تحكم قوافل الزائرين</h1>
          </div>
          <div className="flex items-center gap-4">
            <span>مرحباً، المشرف</span>
            <Button variant="destructive" size="sm" onClick={handleLogout} className="gap-2" data-testid="button-logout">
              <LogOut className="w-4 h-4" />
              خروج
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="trips" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-[600px]">
            <TabsTrigger value="trips" data-testid="tab-trips">إدارة الرحلات</TabsTrigger>
            <TabsTrigger value="bookings" data-testid="tab-bookings">إدارة الحجوزات</TabsTrigger>
            <TabsTrigger value="contacts" data-testid="tab-contacts">رسائل التواصل</TabsTrigger>
          </TabsList>

          {/* Trips Management Tab */}
          <TabsContent value="trips" className="space-y-6">
            {/* Add New Trip Form */}
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  إضافة رحلة جديدة
                </CardTitle>
                <CardDescription>أدخل تفاصيل الرحلة الجديدة ليتم عرضها في الموقع</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>عنوان الرحلة</Label>
                    <Input 
                      placeholder="مثال: رحلة مكة المكرمة - نهاية الأسبوع" 
                      value={tripForm.title}
                      onChange={(e) => setTripForm({ ...tripForm, title: e.target.value })}
                      data-testid="input-trip-title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>تاريخ الرحلة</Label>
                    <Input 
                      type="date" 
                      value={tripForm.date}
                      onChange={(e) => setTripForm({ ...tripForm, date: e.target.value })}
                      data-testid="input-trip-date"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>مدينة المغادرة</Label>
                    <Select 
                      value={tripForm.departureCity} 
                      onValueChange={(val) => setTripForm({ ...tripForm, departureCity: val })}
                    >
                      <SelectTrigger data-testid="select-trip-city">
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
                    <Input 
                      placeholder="اسم الفندق" 
                      value={tripForm.hotelName}
                      onChange={(e) => setTripForm({ ...tripForm, hotelName: e.target.value })}
                      data-testid="input-trip-hotel"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>السعر (ر.س)</Label>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      value={tripForm.price}
                      onChange={(e) => setTripForm({ ...tripForm, price: e.target.value })}
                      data-testid="input-trip-price"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>العدد المتاح</Label>
                    <Input 
                      type="number" 
                      placeholder="50" 
                      value={tripForm.capacity}
                      onChange={(e) => setTripForm({ ...tripForm, capacity: e.target.value })}
                      data-testid="input-trip-capacity"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>عدد الأيام</Label>
                    <Input 
                      type="number" 
                      placeholder="3" 
                      value={tripForm.daysCount}
                      onChange={(e) => setTripForm({ ...tripForm, daysCount: e.target.value })}
                      data-testid="input-trip-days"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>رابط موقع التجمع (Google Maps)</Label>
                    <Input 
                      type="url" 
                      placeholder="https://maps.google.com/..." 
                      value={tripForm.gatheringLocationUrl}
                      onChange={(e) => setTripForm({ ...tripForm, gatheringLocationUrl: e.target.value })}
                      data-testid="input-trip-gathering-location"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>رابط موقع الفندق (Google Maps)</Label>
                    <Input 
                      type="url" 
                      placeholder="https://maps.google.com/..." 
                      value={tripForm.hotelLocationUrl}
                      onChange={(e) => setTripForm({ ...tripForm, hotelLocationUrl: e.target.value })}
                      data-testid="input-trip-hotel-location"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>صورة الرحلة</Label>
                  <div className="flex items-center gap-4">
                    <Input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e)}
                      disabled={uploadingImage}
                      className="flex-1"
                      data-testid="input-trip-image"
                    />
                    {uploadingImage && <Loader2 className="w-5 h-5 animate-spin" />}
                    {tripForm.image && tripForm.image !== "/placeholder-trip.jpg" && (
                      <img src={tripForm.image} alt="معاينة" className="w-16 h-16 object-cover rounded" />
                    )}
                  </div>
                </div>
                <div className="pt-4">
                  <Button 
                    className="w-full md:w-auto bg-primary hover:bg-primary/90 gap-2"
                    onClick={handleCreateTrip}
                    disabled={createTripMutation.isPending}
                    data-testid="button-add-trip"
                  >
                    {createTripMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <PlusCircle className="w-4 h-4" />
                    )}
                    إضافة الرحلة
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Trips List */}
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle>جميع الرحلات</CardTitle>
                <CardDescription>عرض وتعديل وحذف الرحلات المتاحة</CardDescription>
              </CardHeader>
              <CardContent>
                {tripsLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل الرحلات...</span>
                  </div>
                ) : !trips || trips.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">
                    <p className="text-lg">لا توجد رحلات حالياً</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {trips.map((trip) => (
                      <div key={trip.id} className="border rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4" data-testid={`card-trip-${trip.id}`}>
                        <div className="flex-1 space-y-2">
                          <h3 className="font-bold text-lg">{trip.title}</h3>
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {trip.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {getCityName(trip.departureCity)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Hotel className="w-4 h-4" />
                              {trip.hotelName}
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4" />
                              {trip.price} ر.س
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              {trip.capacity} مقعد
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {trip.daysCount} أيام
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="gap-1"
                                onClick={() => setEditingTrip(trip)}
                                data-testid={`button-edit-trip-${trip.id}`}
                              >
                                <Pencil className="w-4 h-4" />
                                تعديل
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-lg" dir="rtl">
                              <DialogHeader>
                                <DialogTitle>تعديل الرحلة</DialogTitle>
                              </DialogHeader>
                              {editingTrip && (
                                <div className="space-y-4 py-4">
                                  <div className="space-y-2">
                                    <Label>عنوان الرحلة</Label>
                                    <Input 
                                      value={editingTrip.title}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, title: e.target.value })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>تاريخ الرحلة</Label>
                                    <Input 
                                      type="date"
                                      value={editingTrip.date}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, date: e.target.value })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>مدينة المغادرة</Label>
                                    <Select 
                                      value={editingTrip.departureCity}
                                      onValueChange={(val) => setEditingTrip({ ...editingTrip, departureCity: val })}
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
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
                                    <Input 
                                      value={editingTrip.hotelName}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, hotelName: e.target.value })}
                                    />
                                  </div>
                                  <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                      <Label>السعر (ر.س)</Label>
                                      <Input 
                                        type="number"
                                        value={editingTrip.price}
                                        onChange={(e) => setEditingTrip({ ...editingTrip, price: e.target.value })}
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>العدد المتاح</Label>
                                      <Input 
                                        type="number"
                                        value={editingTrip.capacity}
                                        onChange={(e) => setEditingTrip({ ...editingTrip, capacity: parseInt(e.target.value) || 0 })}
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label>عدد الأيام</Label>
                                      <Input 
                                        type="number"
                                        value={editingTrip.daysCount}
                                        onChange={(e) => setEditingTrip({ ...editingTrip, daysCount: parseInt(e.target.value) || 3 })}
                                      />
                                    </div>
                                  </div>
                                  <div className="space-y-2">
                                    <Label>رابط موقع التجمع</Label>
                                    <Input 
                                      type="url"
                                      placeholder="https://maps.google.com/..."
                                      value={editingTrip.gatheringLocationUrl || ""}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, gatheringLocationUrl: e.target.value || null })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>رابط موقع الفندق</Label>
                                    <Input 
                                      type="url"
                                      placeholder="https://maps.google.com/..."
                                      value={editingTrip.hotelLocationUrl || ""}
                                      onChange={(e) => setEditingTrip({ ...editingTrip, hotelLocationUrl: e.target.value || null })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>صورة الرحلة</Label>
                                    <div className="flex items-center gap-4">
                                      <Input 
                                        type="file" 
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, true)}
                                        disabled={uploadingEditImage}
                                        className="flex-1"
                                      />
                                      {uploadingEditImage && <Loader2 className="w-5 h-5 animate-spin" />}
                                      {editingTrip.image && (
                                        <img src={editingTrip.image} alt="معاينة" className="w-16 h-16 object-cover rounded" />
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                              <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                  <Button variant="outline">إلغاء</Button>
                                </DialogClose>
                                <Button 
                                  onClick={handleUpdateTrip}
                                  disabled={updateTripMutation.isPending}
                                  data-testid="button-save-trip"
                                >
                                  {updateTripMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : "حفظ التغييرات"}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                          <Button 
                            variant="destructive" 
                            size="sm" 
                            className="gap-1"
                            onClick={() => setDeleteConfirmId({ type: 'trip', id: trip.id })}
                            data-testid={`button-delete-trip-${trip.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                            حذف
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Management Tab */}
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
                  <div className="rounded-md border overflow-x-auto">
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
                          <TableHead className="text-right">إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map((booking) => (
                        <TableRow key={booking.id} data-testid={`row-booking-${booking.id}`}>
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
                              <SelectTrigger className="w-[130px]" data-testid={`select-status-${booking.id}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">قيد الانتظار</SelectItem>
                                <SelectItem value="confirmed">تأكيد</SelectItem>
                                <SelectItem value="cancelled">إلغاء</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => setDeleteConfirmId({ type: 'booking', id: booking.id })}
                              data-testid={`button-delete-booking-${booking.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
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

          {/* Contacts Tab */}
          <TabsContent value="contacts">
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  رسائل التواصل
                </CardTitle>
                <CardDescription>عرض وإدارة رسائل العملاء</CardDescription>
              </CardHeader>
              <CardContent>
                {contactsLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="mr-3 text-lg">جاري تحميل الرسائل...</span>
                  </div>
                ) : !contacts || contacts.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">
                    <p className="text-lg">لا توجد رسائل حالياً</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {contacts.map((contact) => (
                      <div key={contact.id} className="border rounded-lg p-4 space-y-3" data-testid={`card-contact-${contact.id}`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-bold text-lg">{contact.fullName}</h3>
                            <p className="text-sm text-muted-foreground">{contact.email} | {contact.phone}</p>
                          </div>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => setDeleteConfirmId({ type: 'contact', id: contact.id })}
                            data-testid={`button-delete-contact-${contact.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div>
                          <Badge variant="outline" className="mb-2">{contact.subject}</Badge>
                          <p className="text-sm">{contact.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>تأكيد الحذف</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            هل أنت متأكد من حذف هذا العنصر؟ لا يمكن التراجع عن هذا الإجراء.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              إلغاء
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={deleteTripMutation.isPending || deleteBookingMutation.isPending || deleteContactMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {(deleteTripMutation.isPending || deleteBookingMutation.isPending || deleteContactMutation.isPending) ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : "تأكيد الحذف"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
