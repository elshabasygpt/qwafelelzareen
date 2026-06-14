import { useState } from "react";
import { compressImage } from "@/lib/image-compression";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
    DialogFooter,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
    Calendar as CalendarIcon,
    Loader2,
    Eye,
    PlusCircle,
    Pencil,
    Trash2,
    Upload,
    X,
    MapPin,
    DollarSign,
    Users,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { DatePicker } from "@/components/ui/date-picker";

type CityOption = {
    cityName: string;
    price: string;
    gatheringLocationUrl: string;
};

export default function AdminTrips() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedTrip, setSelectedTrip] = useState<any>(null);
    const [editTrip, setEditTrip] = useState<any>(null);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadingSecondary, setUploadingSecondary] = useState(false);
    const [cityOptions, setCityOptions] = useState<CityOption[]>([]);
    const [editCityOptions, setEditCityOptions] = useState<CityOption[]>([]);

    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [formErrors, setFormErrors] = useState<Record<string, string>>();

    const [tripForm, setTripForm] = useState({
        title: "",
        departureDate: "",
        returnDate: "",
        departureCity: "",
        hotelName: "",
        price: "",
        capacity: "",
        image: "",
        secondaryImage: "",
        daysCount: "3",
        gatheringLocationUrl: "",
        hotelLocationUrl: "",
        showPrice: true,
        privateSingleRoomPrice: "",
        privateDoubleRoomPrice: "",
        privateTripleRoomPrice: "",
        madinahVisitPrice: "",
    });

    const { data: trips, isLoading } = useQuery({
        queryKey: ['trips'],
        queryFn: api.trips.getAll,
    });

    const { data: departureCities } = useQuery({
        queryKey: ['departure-cities'],
        queryFn: api.departureCities.getAll,
    });

    const createTripMutation = useMutation({
        mutationFn: api.trips.create,
        onSuccess: async (newTrip: any) => {
            // Save city options for the new trip
            if (cityOptions.length > 0 && newTrip?.id) {
                for (const cityOption of cityOptions) {
                    if (cityOption.cityName && cityOption.price) {
                        try {
                            await api.tripCityOptions.create(newTrip.id, {
                                cityName: cityOption.cityName,
                                gatheringLocationUrl: cityOption.gatheringLocationUrl || undefined,
                                price: parseFloat(cityOption.price),
                            });
                        } catch (error) {
                            console.error('Error creating city option:', error);
                        }
                    }
                }
            }

            queryClient.invalidateQueries({ queryKey: ['trips'] });
            queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
            toast({ title: "تمت إضافة الرحلة بنجاح" });
            setShowAddDialog(false);
            resetForm();
            setCityOptions([]);
        },
        onError: (error: any) => {
            if (error.fieldErrors) {
                const newErrors: Record<string, string> = {};
                for (const key in error.fieldErrors) {
                    newErrors[key] = error.fieldErrors[key][0];
                }
                setFormErrors(newErrors);
            }
            toast({
                title: "خطأ في إضافة الرحلة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updateTripMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => api.trips.update(id, data),
        onSuccess: async (_result: any, variables: { id: number; data: any }) => {
            // Save city options for the updated trip
            // First, we need to delete existing city options and add new ones
            const tripId = variables.id;

            // Get existing city options to delete them
            try {
                const existingOptions = await api.tripCityOptions.getByTripId(tripId);
                for (const option of existingOptions) {
                    await api.tripCityOptions.delete(option.id);
                }
            } catch (error) {
                console.error('Error deleting existing city options:', error);
            }

            // Add new city options
            if (editCityOptions.length > 0) {
                for (const cityOption of editCityOptions) {
                    if (cityOption.cityName && cityOption.price) {
                        try {
                            await api.tripCityOptions.create(tripId, {
                                cityName: cityOption.cityName,
                                gatheringLocationUrl: cityOption.gatheringLocationUrl || undefined,
                                price: parseFloat(cityOption.price),
                            });
                        } catch (error) {
                            console.error('Error creating city option:', error);
                        }
                    }
                }
            }

            queryClient.invalidateQueries({ queryKey: ['trips'] });
            toast({ title: "تم تحديث الرحلة بنجاح" });
            setEditTrip(null);
            setEditCityOptions([]);
        },
        onError: (error: any) => {
            if (error.fieldErrors) {
                const newErrors: Record<string, string> = {};
                for (const key in error.fieldErrors) {
                    newErrors[key] = error.fieldErrors[key][0];
                }
                setFormErrors(newErrors);
            }
            toast({
                title: "خطأ في تحديث الرحلة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deleteTripMutation = useMutation({
        mutationFn: api.trips.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['trips'] });
            queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
            toast({ title: "تم حذف الرحلة بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في حذف الرحلة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isSecondary = false) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (isSecondary) {
            setUploadingSecondary(true);
        } else {
            setUploading(true);
        }

        try {
            const compressedFile = await compressImage(file);
            const result = await api.upload(compressedFile);
            if (editTrip) {
                setEditTrip({
                    ...editTrip,
                    [isSecondary ? 'secondaryImage' : 'image']: result.url
                });
            } else {
                setTripForm({
                    ...tripForm,
                    [isSecondary ? 'secondaryImage' : 'image']: result.url
                });
            }
            toast({ title: "تم رفع الصورة بنجاح" });
        } catch (error: any) {
            toast({
                title: "خطأ في رفع الصورة",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            if (isSecondary) {
                setUploadingSecondary(false);
            } else {
                setUploading(false);
            }
        }
    };

    const handleSubmit = () => {
        if (!tripForm.title || !tripForm.departureDate || !tripForm.returnDate) {
            toast({
                title: "بيانات ناقصة",
                description: "يرجى ملء جميع الحقول المطلوبة",
                variant: "destructive",
            });
            return;
        }

        setFormErrors({});
        createTripMutation.mutate({
            ...tripForm,
            capacity: parseInt(tripForm.capacity),
            daysCount: parseInt(tripForm.daysCount),
            price: parseFloat(tripForm.price),
            privateSingleRoomPrice: tripForm.privateSingleRoomPrice ? parseFloat(tripForm.privateSingleRoomPrice) : null,
            privateDoubleRoomPrice: tripForm.privateDoubleRoomPrice ? parseFloat(tripForm.privateDoubleRoomPrice) : null,
            privateTripleRoomPrice: tripForm.privateTripleRoomPrice ? parseFloat(tripForm.privateTripleRoomPrice) : null,
            madinahVisitPrice: tripForm.madinahVisitPrice ? parseFloat(tripForm.madinahVisitPrice) : null,
            showPrice: tripForm.showPrice ? 1 : 0,
        });
    };

    const handleUpdate = async () => {
        if (!editTrip) return;

        setFormErrors({});

        try {
            // First update the trip
            await api.trips.update(editTrip.id, {
                title: editTrip.title,
                departureDate: editTrip.departureDate,
                returnDate: editTrip.returnDate,
                departureCity: editTrip.departureCity,
                hotelName: editTrip.hotelName,
                image: editTrip.image,
                secondaryImage: editTrip.secondaryImage || null,
                gatheringLocationUrl: editTrip.gatheringLocationUrl || null,
                hotelLocationUrl: editTrip.hotelLocationUrl || null,
                capacity: parseInt(String(editTrip.capacity)),
                daysCount: parseInt(String(editTrip.daysCount)),
                price: parseFloat(String(editTrip.price)),
                privateSingleRoomPrice: editTrip.privateSingleRoomPrice ? parseFloat(String(editTrip.privateSingleRoomPrice)) : null,
                privateDoubleRoomPrice: editTrip.privateDoubleRoomPrice ? parseFloat(String(editTrip.privateDoubleRoomPrice)) : null,
                privateTripleRoomPrice: editTrip.privateTripleRoomPrice ? parseFloat(String(editTrip.privateTripleRoomPrice)) : null,
                madinahVisitPrice: editTrip.madinahVisitPrice ? parseFloat(String(editTrip.madinahVisitPrice)) : null,
                showPrice: editTrip.showPrice ? 1 : 0,
            });

            // Delete existing city options
            try {
                const existingOptions = await api.tripCityOptions.getByTripId(editTrip.id);
                for (const option of existingOptions) {
                    await api.tripCityOptions.delete(option.id);
                }
            } catch (error) {
                console.error('Error deleting existing city options:', error);
            }

            // Add new city options
            for (const cityOption of editCityOptions) {
                if (cityOption.cityName && cityOption.price) {
                    try {
                        await api.tripCityOptions.create(editTrip.id, {
                            cityName: cityOption.cityName,
                            gatheringLocationUrl: cityOption.gatheringLocationUrl || undefined,
                            price: parseFloat(cityOption.price),
                        });
                    } catch (error) {
                        console.error('Error creating city option:', error);
                    }
                }
            }

            queryClient.invalidateQueries({ queryKey: ['trips'] });
            toast({ title: "تم تحديث الرحلة بنجاح" });
            setEditTrip(null);
            setEditCityOptions([]);
        } catch (error: any) {
            toast({
                title: "خطأ في تحديث الرحلة",
                description: error.message,
                variant: "destructive",
            });
        }
    };

    const resetForm = () => {
        setTripForm({
            title: "",
            departureDate: "",
            returnDate: "",
            departureCity: "",
            hotelName: "",
            price: "",
            capacity: "",
            image: "",
            secondaryImage: "",
            daysCount: "3",
            gatheringLocationUrl: "",
            hotelLocationUrl: "",
            showPrice: true,
            privateSingleRoomPrice: "",
            privateDoubleRoomPrice: "",
            privateTripleRoomPrice: "",
            madinahVisitPrice: "",
        });
        setFormErrors({});
    };

    const filteredTrips = trips?.filter((trip: any) =>
        searchTerm === "" ||
        trip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trip.departureCity.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleEditTrip = async (trip: any) => {
        setEditTrip(trip);
        // Load existing city options for this trip
        try {
            const options = await api.tripCityOptions.getByTripId(trip.id);
            const formattedOptions = options.map((opt: any) => ({
                cityName: opt.cityName,
                price: String(opt.price),
                gatheringLocationUrl: opt.gatheringLocationUrl || '',
            }));
            setEditCityOptions(formattedOptions);
        } catch (error) {
            console.error('Error loading city options:', error);
            setEditCityOptions([]);
        }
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
                    <h1 className="text-3xl font-bold font-serif text-primary">إدارة الرحلات</h1>
                    <p className="text-muted-foreground mt-1">
                        إجمالي الرحلات: {trips?.length || 0}
                    </p>
                </div>
                <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                    <PlusCircle className="h-4 w-4" />
                    إضافة رحلة جديدة
                </Button>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="max-w-md">
                        <Label>البحث</Label>
                        <Input
                            placeholder="ابحث بالعنوان أو مدينة المغادرة..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Trips Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CalendarIcon className="h-5 w-5" />
                        قائمة الرحلات
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredTrips && filteredTrips.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>#</TableHead>
                                    <TableHead>العنوان</TableHead>
                                    <TableHead>المغادرة</TableHead>
                                    <TableHead>العودة</TableHead>
                                    <TableHead>المدينة</TableHead>
                                    <TableHead>السعر</TableHead>
                                    <TableHead>السعة</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredTrips.map((trip: any) => (
                                    <TableRow key={trip.id}>
                                        <TableCell className="font-medium">#{trip.id}</TableCell>
                                        <TableCell className="font-medium">{trip.title}</TableCell>
                                        <TableCell>{formatDate(trip.departureDate)}</TableCell>
                                        <TableCell>{formatDate(trip.returnDate)}</TableCell>
                                        <TableCell>{trip.departureCity}</TableCell>
                                        <TableCell className="ltr text-left">{trip.price} ريال</TableCell>
                                        <TableCell>{trip.capacity}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setSelectedTrip(trip)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleEditTrip(trip)}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="outline" size="sm">
                                                            <Trash2 className="h-4 w-4 text-red-600" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                سيتم حذف الرحلة "{trip.title}" نهائياً ولا يمكن التراجع عن هذا الإجراء.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => deleteTripMutation.mutate(trip.id)}
                                                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                            >
                                                                حذف
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-12 text-muted-foreground">
                            <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">لا توجد رحلات</p>
                            <p className="text-sm">لم يتم إضافة أي رحلات بعد</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Trip Dialog */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>إضافة رحلة جديدة</DialogTitle>
                    </DialogHeader>
                    <TripForm
                        form={tripForm}
                        setForm={setTripForm}
                        uploading={uploading}
                        uploadingSecondary={uploadingSecondary}
                        onImageUpload={handleImageUpload}
                        errors={formErrors}
                        cityOptions={cityOptions}
                        setCityOptions={setCityOptions}
                        departureCities={departureCities || []}
                    />
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                            إلغاء
                        </Button>
                        <Button onClick={handleSubmit} disabled={createTripMutation.isPending}>
                            {createTripMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            حفظ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Trip Dialog */}
            <Dialog open={!!editTrip} onOpenChange={() => setEditTrip(null)}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>تعديل الرحلة</DialogTitle>
                    </DialogHeader>
                    {editTrip && (
                        <TripForm
                            form={editTrip}
                            setForm={setEditTrip}
                            uploading={uploading}
                            uploadingSecondary={uploadingSecondary}
                            onImageUpload={handleImageUpload}
                            errors={formErrors}
                            cityOptions={editCityOptions}
                            setCityOptions={setEditCityOptions}
                            departureCities={departureCities || []}
                        />
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditTrip(null)}>
                            إلغاء
                        </Button>
                        <Button onClick={handleUpdate} disabled={updateTripMutation.isPending}>
                            {updateTripMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            تحديث
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Trip Dialog */}
            <Dialog open={!!selectedTrip} onOpenChange={() => setSelectedTrip(null)}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>تفاصيل الرحلة</DialogTitle>
                    </DialogHeader>
                    {selectedTrip && (
                        <div className="space-y-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">العنوان</Label>
                                    <p className="font-medium">{selectedTrip.title}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">مدينة المغادرة</Label>
                                    <p className="font-medium">{selectedTrip.departureCity}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">تاريخ المغادرة</Label>
                                    <p className="font-medium">{formatDate(selectedTrip.departureDate)}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">تاريخ العودة</Label>
                                    <p className="font-medium">{formatDate(selectedTrip.returnDate)}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">اسم الفندق</Label>
                                    <p className="font-medium">{selectedTrip.hotelName}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">عدد الأيام</Label>
                                    <p className="font-medium">{selectedTrip.daysCount} أيام</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">السعر</Label>
                                    <p className="font-medium">{selectedTrip.price} ريال</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">السعة</Label>
                                    <p className="font-medium">{selectedTrip.capacity} شخص</p>
                                </div>
                            </div>
                            {selectedTrip.image && (
                                <div className="space-y-2">
                                    <Label className="text-muted-foreground">الصورة الرئيسية</Label>
                                    <img
                                        src={selectedTrip.image}
                                        alt={selectedTrip.title}
                                        className="w-full h-48 object-cover rounded-lg"
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

// Trip Form Component
function TripForm({ form, setForm, uploading, uploadingSecondary, onImageUpload, errors, cityOptions = [], setCityOptions, departureCities = [] }: any) {
    const addCityOption = () => {
        setCityOptions([...cityOptions, { cityName: '', price: '', gatheringLocationUrl: '' }]);
    };

    const updateCityOption = (index: number, field: string, value: string) => {
        const newOptions = [...cityOptions];
        newOptions[index] = { ...newOptions[index], [field]: value };
        setCityOptions(newOptions);
    };

    const removeCityOption = (index: number) => {
        setCityOptions(cityOptions.filter((_: any, i: number) => i !== index));
    };

    return (
        <div className="space-y-6">
            {/* Basic Info */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">معلومات أساسية</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>عنوان الرحلة *</Label>
                            <Input
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                placeholder="مثال: رحلة عمرة 7 أيام"
                            />
                            {errors?.title && <p className="text-sm text-red-500">{errors.title}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>مدينة المغادرة الافتراضية *</Label>
                            <Input
                                value={form.departureCity}
                                onChange={(e) => setForm({ ...form, departureCity: e.target.value })}
                                placeholder="مثال: أبها"
                            />
                            {errors?.departureCity && <p className="text-sm text-red-500">{errors.departureCity}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>اسم الفندق *</Label>
                            <Input
                                value={form.hotelName}
                                onChange={(e) => setForm({ ...form, hotelName: e.target.value })}
                                placeholder="مثال: فندق دار التوحيد"
                            />
                            {errors?.hotelName && <p className="text-sm text-red-500">{errors.hotelName}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>عدد الأيام *</Label>
                            <Input
                                type="number"
                                value={form.daysCount}
                                onChange={(e) => setForm({ ...form, daysCount: e.target.value })}
                                placeholder="3"
                            />
                            {errors?.daysCount && <p className="text-sm text-red-500">{errors.daysCount}</p>}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Dates */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4" />
                        التواريخ
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>تاريخ المغادرة *</Label>
                            <Input
                                type="date"
                                value={form.departureDate}
                                onChange={(e) => setForm({ ...form, departureDate: e.target.value })}
                            />
                            {errors?.departureDate && <p className="text-sm text-red-500">{errors.departureDate}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>تاريخ العودة *</Label>
                            <Input
                                type="date"
                                value={form.returnDate}
                                onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
                            />
                            {errors?.returnDate && <p className="text-sm text-red-500">{errors.returnDate}</p>}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Pricing */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <DollarSign className="h-4 w-4" />
                        الأسعار
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>السعر الأساسي (ريال) *</Label>
                            <Input
                                value={form.price}
                                onChange={(e) => setForm({ ...form, price: e.target.value })}
                                placeholder="2500"
                            />
                            {errors?.price && <p className="text-sm text-red-500">{errors.price}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>السعة *</Label>
                            <Input
                                type="number"
                                value={form.capacity}
                                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                                placeholder="50"
                            />
                            {errors?.capacity && <p className="text-sm text-red-500">{errors.capacity}</p>}
                        </div>
                        <div className="flex items-center space-x-2 space-x-reverse">
                            <Switch
                                checked={form.showPrice}
                                onCheckedChange={(checked) => setForm({ ...form, showPrice: checked })}
                            />
                            <Label>إظهار السعر</Label>
                        </div>
                        {errors?.showPrice && <p className="text-sm text-red-500 md:col-span-2">{errors.showPrice}</p>}
                    </div>
                    <Separator />
                    <p className="text-sm font-medium text-muted-foreground">أسعار الغرف الخاصة (إضافي)</p>
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>غرفة فردية خاصة</Label>
                            <Input
                                value={form.privateSingleRoomPrice}
                                onChange={(e) => setForm({ ...form, privateSingleRoomPrice: e.target.value })}
                                placeholder="3500"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>غرفة مزدوجة خاصة</Label>
                            <Input
                                value={form.privateDoubleRoomPrice}
                                onChange={(e) => setForm({ ...form, privateDoubleRoomPrice: e.target.value })}
                                placeholder="3000"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>غرفة ثلاثية خاصة</Label>
                            <Input
                                value={form.privateTripleRoomPrice}
                                onChange={(e) => setForm({ ...form, privateTripleRoomPrice: e.target.value })}
                                placeholder="2800"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>زيارة المدينة</Label>
                            <Input
                                value={form.madinahVisitPrice}
                                onChange={(e) => setForm({ ...form, madinahVisitPrice: e.target.value })}
                                placeholder="500"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Departure Cities with Pricing */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            مدن المغادرة والأسعار
                        </CardTitle>
                        <Button type="button" variant="outline" size="sm" onClick={addCityOption} className="gap-1">
                            <PlusCircle className="h-4 w-4" />
                            إضافة مدينة
                        </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        أضف مدن المغادرة المختلفة مع السعر الخاص لكل مدينة بناءً على المسافة
                    </p>
                </CardHeader>
                <CardContent>
                    {cityOptions.length === 0 ? (
                        <div className="text-center py-8 border-2 border-dashed rounded-lg">
                            <MapPin className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                            <p className="text-muted-foreground">لم يتم إضافة مدن مغادرة بعد</p>
                            <p className="text-xs text-muted-foreground mt-1">اضغط على "إضافة مدينة" لإضافة مدينة جديدة</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {cityOptions.map((cityOption: any, index: number) => (
                                <div key={index} className="p-4 border rounded-lg bg-muted/30">
                                    <div className="flex justify-between items-start mb-3">
                                        <span className="text-sm font-medium">مدينة {index + 1}</span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeCityOption(index)}
                                            className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="grid gap-4 md:grid-cols-3">
                                        <div className="space-y-2">
                                            <Label className="text-xs">اسم المدينة *</Label>
                                            {departureCities.length > 0 ? (
                                                <select
                                                    value={cityOption.cityName}
                                                    onChange={(e) => updateCityOption(index, 'cityName', e.target.value)}
                                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                >
                                                    <option value="">اختر المدينة</option>
                                                    {departureCities.map((city: any) => (
                                                        <option key={city.id} value={city.name}>
                                                            {city.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <Input
                                                    value={cityOption.cityName}
                                                    onChange={(e) => updateCityOption(index, 'cityName', e.target.value)}
                                                    placeholder="مثال: خميس مشيط"
                                                />
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs">السعر (ريال) *</Label>
                                            <Input
                                                type="number"
                                                value={cityOption.price}
                                                onChange={(e) => updateCityOption(index, 'price', e.target.value)}
                                                placeholder="2400"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs">موقع التجمع</Label>
                                            <Input
                                                value={cityOption.gatheringLocationUrl}
                                                onChange={(e) => updateCityOption(index, 'gatheringLocationUrl', e.target.value)}
                                                placeholder="https://maps.google.com/..."
                                                dir="ltr"
                                                className="text-left"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Locations */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        المواقع العامة (Google Maps)
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>رابط موقع التجمع الافتراضي</Label>
                            <Input
                                value={form.gatheringLocationUrl}
                                onChange={(e) => setForm({ ...form, gatheringLocationUrl: e.target.value })}
                                placeholder="https://maps.google.com/..."
                                dir="ltr"
                                className="text-left"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>رابط موقع الفندق</Label>
                            <Input
                                value={form.hotelLocationUrl}
                                onChange={(e) => setForm({ ...form, hotelLocationUrl: e.target.value })}
                                placeholder="https://maps.google.com/..."
                                dir="ltr"
                                className="text-left"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Images */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">الصور</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>الصورة الرئيسية *</Label>
                            {form.image && (
                                <img src={form.image} alt="Preview" className="w-full h-32 object-cover rounded-lg mb-2" />
                            )}
                            <div className="flex items-center gap-2">
                                <Input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => onImageUpload(e, false)}
                                    disabled={uploading}
                                />
                                {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
                            </div>
                            <p className="text-xs text-muted-foreground">المقاس المقترح: 800x600 بكسل</p>
                            {errors?.image && <p className="text-sm text-red-500">{errors.image}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>الصورة الثانوية</Label>
                            {form.secondaryImage && (
                                <img src={form.secondaryImage} alt="Preview" className="w-full h-32 object-cover rounded-lg mb-2" />
                            )}
                            <div className="flex items-center gap-2">
                                <Input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => onImageUpload(e, true)}
                                    disabled={uploadingSecondary}
                                />
                                {uploadingSecondary && <Loader2 className="h-4 w-4 animate-spin" />}
                            </div>
                            <p className="text-xs text-muted-foreground">المقاس المقترح: 800x600 بكسل</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
