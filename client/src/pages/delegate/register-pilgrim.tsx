import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Loader2, UserPlus, Calendar, Hotel, Users, Baby, MapPin, CheckCircle2, Percent, FileText, Printer } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

interface Trip {
    id: number;
    title: string;
    description: string;
    image: string;
    departureDate: string;
    returnDate: string;
    departureCity: string;
    price: string;
    hotelName: string;
    hotelRating: number;
    privateSingleRoomPrice?: string;
    privateDoubleRoomPrice?: string;
    privateTripleRoomPrice?: string;
    madinahVisitPrice?: string;
    showPrice?: number;
    status: string;
}

interface TripCityOption {
    id: number;
    tripId: number;
    cityName: string;
    gatheringLocationUrl: string | null;
    price: string;
}

async function fetchTrips(): Promise<Trip[]> {
    const res = await fetch("/api/trips", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب الرحلات");
    return res.json();
}

async function fetchTripCityOptions(tripId: number): Promise<TripCityOption[]> {
    const res = await fetch(`/api/trip-city-options?tripId=${tripId}`, { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب خيارات المدن");
    return res.json();
}

async function createPilgrimBooking(data: any) {
    const res = await fetch("/api/delegate/pilgrims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "فشل في تسجيل المعتمر");
    }
    return res.json();
}

interface DelegateInfo {
    id: number;
    fullName: string;
    branch: string;
}

async function fetchDelegateMe(): Promise<DelegateInfo> {
    const res = await fetch("/api/delegate/me", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب بيانات المندوب");
    return res.json();
}

export default function RegisterPilgrim() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [, setLocation] = useLocation();
    const [isSuccess, setIsSuccess] = useState(false);
    const invoiceRef = useRef<HTMLDivElement>(null);

    // Trip selection
    const [selectedTripId, setSelectedTripId] = useState<number | null>(null);
    const [selectedCityOption, setSelectedCityOption] = useState<TripCityOption | null>(null);

    // Form data
    const [formData, setFormData] = useState({
        fullName: "",
        nationalId: "",
        nationality: "سعودي",
        phone: "",
        gender: "male",
        familyStatus: "single",
        adultsCount: 1,
        childrenCount: 0,
        infantsCount: 0,
        departureCity: "",
        roomType: "shared",
        madinahVisit: false,
        discount: 0,
        notes: "",
    });

    const [childrenAges, setChildrenAges] = useState<number[]>([]);
    const [additionalPassengers, setAdditionalPassengers] = useState<{ name: string; nationalId: string; nationality: string; phone: string; gender: string }[]>([]);

    // Fetch trips
    const { data: trips = [], isLoading: tripsLoading } = useQuery({
        queryKey: ['trips'],
        queryFn: fetchTrips,
    });

    // Filter active trips only (if status exists) or show all
    const activeTrips = trips.filter(t => !t.status || t.status === 'active');

    // Fetch city options for selected trip
    const { data: cityOptions = [] } = useQuery({
        queryKey: ['tripCityOptions', selectedTripId],
        queryFn: () => fetchTripCityOptions(selectedTripId!),
        enabled: !!selectedTripId,
    });

    // Fetch delegate info
    const { data: delegate } = useQuery({
        queryKey: ['delegate-me'],
        queryFn: fetchDelegateMe,
    });

    const selectedTrip = trips.find(t => t.id === selectedTripId);
    const hasCityOptions = cityOptions.length > 0;

    // Update city option when departureCity changes
    useEffect(() => {
        if (formData.departureCity && cityOptions.length > 0) {
            const option = cityOptions.find(opt => opt.cityName === formData.departureCity);
            setSelectedCityOption(option || null);
        } else {
            setSelectedCityOption(null);
        }
    }, [formData.departureCity, cityOptions]);

    // Handle children ages array
    useEffect(() => {
        const newAges = [...childrenAges];
        if (formData.childrenCount > childrenAges.length) {
            for (let i = childrenAges.length; i < formData.childrenCount; i++) {
                newAges.push(2);
            }
        } else if (formData.childrenCount < childrenAges.length) {
            newAges.length = formData.childrenCount;
        }
        if (newAges.length !== childrenAges.length) {
            setChildrenAges(newAges);
        }
    }, [formData.childrenCount, childrenAges.length]);

    // Handle additional passengers
    useEffect(() => {
        const additionalCount = formData.adultsCount - 1;
        const newPassengers = [...additionalPassengers];
        if (additionalCount > additionalPassengers.length) {
            for (let i = additionalPassengers.length; i < additionalCount; i++) {
                newPassengers.push({ name: "", nationalId: "", nationality: "", phone: "", gender: "male" });
            }
        } else if (additionalCount < additionalPassengers.length) {
            newPassengers.length = Math.max(0, additionalCount);
        }
        if (newPassengers.length !== additionalPassengers.length) {
            setAdditionalPassengers(newPassengers);
        }
    }, [formData.adultsCount, additionalPassengers.length]);

    // Price calculations
    const getBasePrice = () => {
        if (selectedCityOption) {
            return parseFloat(selectedCityOption.price);
        }
        return selectedTrip ? parseFloat(selectedTrip.price) : 0;
    };

    const getPrivateRoomFlatFee = (type: string) => {
        if (!selectedTrip) return 0;
        switch (type) {
            case "private_single":
                return selectedTrip.privateSingleRoomPrice ? parseFloat(selectedTrip.privateSingleRoomPrice) : 0;
            case "private_double":
                return selectedTrip.privateDoubleRoomPrice ? parseFloat(selectedTrip.privateDoubleRoomPrice) : 0;
            case "private_triple":
                return selectedTrip.privateTripleRoomPrice ? parseFloat(selectedTrip.privateTripleRoomPrice) : 0;
            default:
                return 0;
        }
    };

    const getMadinahVisitPrice = () => {
        if (!selectedTrip || !selectedTrip.madinahVisitPrice) return 0;
        return parseFloat(selectedTrip.madinahVisitPrice);
    };

    const getPerPersonPrice = () => {
        let price = getBasePrice();
        if (formData.madinahVisit) {
            price += getMadinahVisitPrice();
        }
        return price;
    };

    const payingPassengers = formData.adultsCount + formData.childrenCount;
    const perPersonPrice = getPerPersonPrice();
    const privateRoomFee = getPrivateRoomFlatFee(formData.roomType);
    const subtotalPrice = (perPersonPrice * payingPassengers) + privateRoomFee;
    const totalPrice = Math.max(0, subtotalPrice - formData.discount);

    const getRoomTypeName = (type: string) => {
        switch (type) {
            case "shared": return "غرفة مشتركة";
            case "private_single": return "غرفة خاصة (فردي)";
            case "private_double": return "غرفة خاصة (ثنائي)";
            case "private_triple": return "غرفة خاصة (ثلاثي)";
            default: return "غرفة مشتركة";
        }
    };

    const mutation = useMutation({
        mutationFn: createPilgrimBooking,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['delegate-me'] });
            queryClient.invalidateQueries({ queryKey: ['delegate-pilgrims'] });
            setIsSuccess(true);
        },
        onError: (err: any) => {
            toast({ title: "خطأ", description: err.message, variant: "destructive" });
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedTripId) {
            toast({ title: "يرجى اختيار رحلة", variant: "destructive" });
            return;
        }

        if (!formData.fullName || !formData.nationalId || !formData.phone) {
            toast({ title: "يرجى تعبئة جميع الحقول المطلوبة", variant: "destructive" });
            return;
        }

        if (hasCityOptions && !formData.departureCity) {
            toast({ title: "يرجى اختيار مدينة الانطلاق", variant: "destructive" });
            return;
        }

        const childrenAgesStr = childrenAges.length > 0 ? childrenAges.join(',') : undefined;
        const additionalPassengersStr = additionalPassengers.length > 0
            ? JSON.stringify(additionalPassengers.filter(p => p.name.trim() || p.nationalId.trim()))
            : undefined;

        mutation.mutate({
            // Trip info
            tripId: selectedTripId,
            travelDate: selectedTrip?.departureDate,
            returnDate: selectedTrip?.returnDate,
            hotelName: selectedTrip?.hotelName,
            departureCity: formData.departureCity || selectedTrip?.departureCity,

            // Personal info
            fullName: formData.fullName,
            nationalId: formData.nationalId,
            nationality: formData.nationality,
            phone: formData.phone,
            gender: formData.gender,

            // Booking details
            roomType: formData.roomType,
            packageType: formData.roomType === 'shared' ? 'standard' : 'vip',
            packagePrice: totalPrice,

            // Passengers
            adultsCount: formData.adultsCount,
            childrenCount: formData.childrenCount,
            infantsCount: formData.infantsCount,
            childrenAges: childrenAgesStr,
            additionalPassengers: additionalPassengersStr,
            madinahVisit: formData.madinahVisit ? 1 : 0,

            // Discount and notes
            discount: formData.discount,
            notes: formData.notes,
        });
    };

    const updateField = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Print invoice function
    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            const invoiceHtml = `
                <!DOCTYPE html>
                <html dir="rtl" lang="ar">
                <head>
                    <meta charset="UTF-8">
                    <title>فاتورة تسجيل معتمر</title>
                    <style>
                        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap');
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body { 
                            font-family: 'Cairo', sans-serif; 
                            padding: 20px; 
                            direction: rtl; 
                            background: #f8f9fa;
                        }
                        .invoice-container { 
                            max-width: 700px; 
                            margin: 0 auto; 
                            background: white;
                            border: 3px solid #1E3A8A; 
                            border-radius: 16px; 
                            overflow: hidden;
                            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                        }
                        .invoice-header {
                            background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%);
                            color: white;
                            padding: 24px;
                            text-align: center;
                        }
                        .company-name {
                            font-size: 24px;
                            font-weight: 700;
                            color: #D4AF37;
                        }
                        .invoice-title {
                            font-size: 16px;
                            margin-top: 8px;
                            opacity: 0.9;
                        }
                        .invoice-body { padding: 24px; }
                        .section { 
                            background: #F8FAFC; 
                            padding: 16px; 
                            border-radius: 12px; 
                            margin-bottom: 16px;
                            border: 1px solid #E2E8F0;
                        }
                        .section-title { 
                            color: #1E3A8A; 
                            font-weight: 700; 
                            font-size: 15px;
                            margin-bottom: 12px; 
                            border-bottom: 2px solid #D4AF37; 
                            padding-bottom: 8px;
                        }
                        .row { 
                            display: flex; 
                            justify-content: space-between; 
                            padding: 6px 0; 
                            font-size: 14px;
                            border-bottom: 1px dashed #E2E8F0;
                        }
                        .row:last-child { border-bottom: none; }
                        .row .label { color: #64748B; }
                        .row .value { font-weight: 600; color: #1E293B; }
                        .total-section { 
                            background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%);
                            color: white;
                            padding: 16px 24px;
                            display: flex; 
                            justify-content: space-between; 
                            align-items: center;
                        }
                        .total-label { font-weight: 600; font-size: 16px; }
                        .total-value { font-size: 24px; font-weight: 700; color: #D4AF37; }
                        .footer {
                            text-align: center;
                            padding: 16px;
                            color: #64748B;
                            font-size: 12px;
                            border-top: 1px solid #E2E8F0;
                        }
                        .discount { color: #22C55E; }
                        @media print {
                            body { padding: 0; background: white; }
                            .invoice-container { box-shadow: none; }
                        }
                    </style>
                </head>
                <body>
                    <div class="invoice-container">
                        <div class="invoice-header">
                            <div class="company-name">قوافل الزائرين</div>
                            <div class="invoice-title">فاتورة تسجيل معتمر</div>
                            <div style="margin-top: 12px; display: flex; justify-content: center; gap: 30px; font-size: 14px;">
                                <span>رقم الفاتورة: <strong style="color: #D4AF37;">INV-${Date.now().toString().slice(-8)}</strong></span>
                                ${delegate ? `<span>المندوب: <strong>${delegate.fullName}</strong></span>` : ''}
                            </div>
                        </div>
                        <div class="invoice-body">
                            <div class="section">
                                <div class="section-title">معلومات الرحلة</div>
                                <div class="row"><span class="label">الرحلة:</span><span class="value">${selectedTrip?.title || ''}</span></div>
                                <div class="row"><span class="label">تاريخ المغادرة:</span><span class="value">${selectedTrip?.departureDate || ''}</span></div>
                                <div class="row"><span class="label">تاريخ العودة:</span><span class="value">${selectedTrip?.returnDate || ''}</span></div>
                                <div class="row"><span class="label">الفندق:</span><span class="value">${selectedTrip?.hotelName || ''}</span></div>
                                <div class="row"><span class="label">مدينة الانطلاق:</span><span class="value">${formData.departureCity || selectedTrip?.departureCity || ''}</span></div>
                            </div>
                            <div class="section">
                                <div class="section-title">بيانات المعتمر الرئيسي</div>
                                <div class="row"><span class="label">الاسم:</span><span class="value">${formData.fullName}</span></div>
                                <div class="row"><span class="label">رقم الهوية:</span><span class="value">${formData.nationalId}</span></div>
                                <div class="row"><span class="label">الجنسية:</span><span class="value">${formData.nationality}</span></div>
                                <div class="row"><span class="label">رقم الجوال:</span><span class="value">${formData.phone}</span></div>
                                <div class="row"><span class="label">الجنس:</span><span class="value">${formData.gender === 'male' ? 'ذكر' : 'أنثى'}</span></div>
                            </div>
                            <div class="section">
                                <div class="section-title">تفاصيل الحجز</div>
                                <div class="row"><span class="label">نوع الغرفة:</span><span class="value">${getRoomTypeName(formData.roomType)}</span></div>
                                <div class="row"><span class="label">عدد الكبار:</span><span class="value">${formData.adultsCount}</span></div>
                                ${formData.childrenCount > 0 ? `<div class="row"><span class="label">عدد الأطفال:</span><span class="value">${formData.childrenCount}</span></div>` : ''}
                                ${formData.infantsCount > 0 ? `<div class="row"><span class="label">عدد الرضع:</span><span class="value">${formData.infantsCount}</span></div>` : ''}
                                <div class="row"><span class="label">زيارة المدينة:</span><span class="value">${formData.madinahVisit ? 'نعم' : 'لا'}</span></div>
                                <div class="row"><span class="label">سعر الفرد:</span><span class="value">${perPersonPrice} ر.س</span></div>
                                ${privateRoomFee > 0 ? `<div class="row"><span class="label">رسوم الغرفة الخاصة:</span><span class="value">+${privateRoomFee} ر.س</span></div>` : ''}
                                ${formData.discount > 0 ? `<div class="row"><span class="label">الخصم:</span><span class="value discount">-${formData.discount} ر.س</span></div>` : ''}
                            </div>
                            ${formData.notes ? `
                            <div class="section">
                                <div class="section-title">ملاحظات</div>
                                <p style="font-size: 14px; color: #475569;">${formData.notes}</p>
                            </div>
                            ` : ''}
                        </div>
                        <div class="total-section">
                            <span class="total-label">الإجمالي النهائي</span>
                            <span class="total-value">${totalPrice} ر.س</span>
                        </div>
                        <div class="footer">
                            <p>تاريخ الطباعة: ${new Date().toLocaleDateString('ar-SA')}</p>
                            <p>قوافل الزائرين - رحلات عمرة مميزة</p>
                        </div>
                    </div>
                    <script>
                        window.onload = function() { window.print(); }
                    </script>
                </body>
                </html>
            `;
            printWindow.document.write(invoiceHtml);
            printWindow.document.close();
        }
    };

    if (isSuccess) {
        return (
            <div className="max-w-2xl mx-auto">
                <Card className="border-none shadow-xl">
                    <CardHeader className="text-center">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 className="w-10 h-10" />
                        </div>
                        <CardTitle className="text-2xl text-green-700">تم تسجيل المعتمر بنجاح!</CardTitle>
                        <CardDescription>تم إضافة المعتمر إلى قائمتك بنجاح</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">الرحلة:</span>
                                <span className="font-medium">{selectedTrip?.title}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">الاسم:</span>
                                <span className="font-medium">{formData.fullName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">عدد المسافرين:</span>
                                <span className="font-medium">{payingPassengers + formData.infantsCount}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between text-lg font-bold">
                                <span>الإجمالي:</span>
                                <span className="text-primary">{totalPrice} ر.س</span>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Button variant="outline" className="flex-1" onClick={() => {
                                setIsSuccess(false);
                                setFormData({
                                    fullName: "",
                                    nationalId: "",
                                    nationality: "سعودي",
                                    phone: "",
                                    gender: "male",
                                    familyStatus: "single",
                                    adultsCount: 1,
                                    childrenCount: 0,
                                    infantsCount: 0,
                                    departureCity: "",
                                    roomType: "shared",
                                    madinahVisit: false,
                                    discount: 0,
                                    notes: "",
                                });
                                setAdditionalPassengers([]);
                                setChildrenAges([]);
                            }}>
                                تسجيل معتمر آخر
                            </Button>
                            <Button variant="secondary" className="flex-1" onClick={handlePrint}>
                                <Printer className="ml-2 h-4 w-4" />
                                طباعة الفاتورة
                            </Button>
                            <Button className="flex-1" onClick={() => setLocation("/delegate/my-pilgrims")}>
                                عرض معتمريني
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
                <UserPlus className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold">تسجيل معتمر جديد</h1>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Right side - Form */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Trip Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="h-5 w-5" />
                                    اختيار الرحلة
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {tripsLoading ? (
                                    <div className="flex justify-center py-4">
                                        <Loader2 className="animate-spin" />
                                    </div>
                                ) : (
                                    <Select
                                        value={selectedTripId?.toString() || ""}
                                        onValueChange={v => setSelectedTripId(parseInt(v))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="اختر الرحلة" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {activeTrips.map(trip => (
                                                <SelectItem key={trip.id} value={trip.id.toString()}>
                                                    {trip.title} - {trip.departureDate}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}

                                {/* City selection - like booking system */}
                                {selectedTripId && hasCityOptions && (
                                    <div className="mt-4">
                                        <Label>مدينة الانطلاق *</Label>
                                        <Select
                                            value={formData.departureCity}
                                            onValueChange={v => updateField('departureCity', v)}
                                        >
                                            <SelectTrigger className="mt-2">
                                                <SelectValue placeholder="اختر مدينة الانطلاق" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {cityOptions.map(option => (
                                                    <SelectItem key={option.id} value={option.cityName}>
                                                        {option.cityName} ({option.price} ر.س)
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Room Type */}
                        {selectedTrip && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Hotel className="h-5 w-5" />
                                        نوع الغرفة
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <RadioGroup
                                        value={formData.roomType}
                                        onValueChange={v => updateField('roomType', v)}
                                        className="space-y-2"
                                    >
                                        <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg">
                                            <RadioGroupItem value="shared" id="shared" />
                                            <Label htmlFor="shared" className="flex-1 cursor-pointer">
                                                <div className="flex justify-between items-center">
                                                    <span>غرفة مشتركة</span>
                                                    <span className="font-bold text-primary">{getBasePrice()} ر.س</span>
                                                </div>
                                            </Label>
                                        </div>

                                        {selectedTrip.privateSingleRoomPrice && (
                                            <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg">
                                                <RadioGroupItem value="private_single" id="private_single" />
                                                <Label htmlFor="private_single" className="flex-1 cursor-pointer">
                                                    <div className="flex justify-between items-center">
                                                        <span>غرفة خاصة (فردي)</span>
                                                        <span className="font-bold text-secondary">+{parseFloat(selectedTrip.privateSingleRoomPrice)} ر.س</span>
                                                    </div>
                                                </Label>
                                            </div>
                                        )}

                                        {selectedTrip.privateDoubleRoomPrice && (
                                            <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg">
                                                <RadioGroupItem value="private_double" id="private_double" />
                                                <Label htmlFor="private_double" className="flex-1 cursor-pointer">
                                                    <div className="flex justify-between items-center">
                                                        <span>غرفة خاصة (ثنائي)</span>
                                                        <span className="font-bold text-secondary">+{parseFloat(selectedTrip.privateDoubleRoomPrice)} ر.س</span>
                                                    </div>
                                                </Label>
                                            </div>
                                        )}

                                        {selectedTrip.privateTripleRoomPrice && (
                                            <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg">
                                                <RadioGroupItem value="private_triple" id="private_triple" />
                                                <Label htmlFor="private_triple" className="flex-1 cursor-pointer">
                                                    <div className="flex justify-between items-center">
                                                        <span>غرفة خاصة (ثلاثي)</span>
                                                        <span className="font-bold text-secondary">+{parseFloat(selectedTrip.privateTripleRoomPrice)} ر.س</span>
                                                    </div>
                                                </Label>
                                            </div>
                                        )}
                                    </RadioGroup>

                                    {/* Madinah Visit */}
                                    {selectedTrip.madinahVisitPrice && (
                                        <div className="flex items-center justify-between bg-muted/50 p-4 rounded-lg mt-4">
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    id="madinahVisit"
                                                    checked={formData.madinahVisit}
                                                    onChange={e => updateField('madinahVisit', e.target.checked)}
                                                    className="w-5 h-5 accent-primary"
                                                />
                                                <Label htmlFor="madinahVisit" className="cursor-pointer font-medium">
                                                    زيارة المدينة المنورة
                                                </Label>
                                            </div>
                                            <span className="font-bold text-secondary">+{getMadinahVisitPrice()} ر.س/للفرد</span>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Personal Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle>البيانات الشخصية</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>الاسم الرباعي *</Label>
                                    <Input
                                        value={formData.fullName}
                                        onChange={e => updateField('fullName', e.target.value)}
                                        placeholder="الاسم كما في الهوية"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>رقم الهوية / الباسبور *</Label>
                                    <Input
                                        value={formData.nationalId}
                                        onChange={e => updateField('nationalId', e.target.value)}
                                        dir="ltr"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>الجنسية *</Label>
                                    <Input
                                        value={formData.nationality}
                                        onChange={e => updateField('nationality', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>رقم الجوال *</Label>
                                    <Input
                                        value={formData.phone}
                                        onChange={e => updateField('phone', e.target.value)}
                                        dir="ltr"
                                        placeholder="05xxxxxxxx"
                                    />
                                </div>

                                {/* Gender */}
                                <div className="space-y-2">
                                    <Label>الجنس</Label>
                                    <RadioGroup
                                        value={formData.gender}
                                        onValueChange={v => updateField('gender', v)}
                                        className="flex gap-4"
                                    >
                                        <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg flex-1">
                                            <RadioGroupItem value="male" id="male" />
                                            <Label htmlFor="male" className="cursor-pointer">ذكر</Label>
                                        </div>
                                        <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg flex-1">
                                            <RadioGroupItem value="female" id="female" />
                                            <Label htmlFor="female" className="cursor-pointer">أنثى</Label>
                                        </div>
                                    </RadioGroup>
                                </div>

                                {/* Family Status */}
                                <div className="space-y-2">
                                    <Label>الحالة الاجتماعية</Label>
                                    <RadioGroup
                                        value={formData.familyStatus}
                                        onValueChange={v => updateField('familyStatus', v)}
                                        className="flex gap-4"
                                    >
                                        <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg flex-1">
                                            <RadioGroupItem value="single" id="single" />
                                            <Label htmlFor="single" className="cursor-pointer">عازب</Label>
                                        </div>
                                        <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg flex-1">
                                            <RadioGroupItem value="family" id="family" />
                                            <Label htmlFor="family" className="cursor-pointer">عائلة</Label>
                                        </div>
                                    </RadioGroup>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Passengers Count */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    عدد المسافرين
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label>الكبار (12+ سنة)</Label>
                                        <Input
                                            type="number"
                                            min="1"
                                            max="10"
                                            value={formData.adultsCount}
                                            onChange={e => updateField('adultsCount', parseInt(e.target.value) || 1)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>الأطفال (2-12 سنة)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="10"
                                            value={formData.childrenCount}
                                            onChange={e => updateField('childrenCount', parseInt(e.target.value) || 0)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>الرضع (أقل من سنتين)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="5"
                                            value={formData.infantsCount}
                                            onChange={e => updateField('infantsCount', parseInt(e.target.value) || 0)}
                                        />
                                    </div>
                                </div>

                                {/* Children Ages */}
                                {formData.childrenCount > 0 && (
                                    <div className="bg-blue-50 p-4 rounded-lg space-y-3">
                                        <Label className="text-blue-700 flex items-center gap-2">
                                            <Baby className="h-4 w-4" />
                                            أعمار الأطفال
                                        </Label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {childrenAges.map((age, index) => (
                                                <div key={index} className="space-y-1">
                                                    <span className="text-xs text-muted-foreground">طفل {index + 1}</span>
                                                    <Select
                                                        value={age.toString()}
                                                        onValueChange={v => {
                                                            const newAges = [...childrenAges];
                                                            newAges[index] = parseInt(v);
                                                            setChildrenAges(newAges);
                                                        }}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(a => (
                                                                <SelectItem key={a} value={a.toString()}>{a} سنوات</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Additional Passengers */}
                                {additionalPassengers.length > 0 && (
                                    <div className="space-y-4">
                                        <Label className="flex items-center gap-2">
                                            <Users className="h-4 w-4" />
                                            بيانات المسافرين الإضافيين
                                        </Label>
                                        {additionalPassengers.map((passenger, index) => (
                                            <div key={index} className="bg-muted/50 p-4 rounded-lg space-y-3">
                                                <span className="font-medium">راكب {index + 2}</span>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <Input
                                                        placeholder="الاسم الكامل"
                                                        value={passenger.name}
                                                        onChange={e => {
                                                            const newPassengers = [...additionalPassengers];
                                                            newPassengers[index] = { ...passenger, name: e.target.value };
                                                            setAdditionalPassengers(newPassengers);
                                                        }}
                                                    />
                                                    <Input
                                                        placeholder="رقم الهوية"
                                                        value={passenger.nationalId}
                                                        onChange={e => {
                                                            const newPassengers = [...additionalPassengers];
                                                            newPassengers[index] = { ...passenger, nationalId: e.target.value };
                                                            setAdditionalPassengers(newPassengers);
                                                        }}
                                                        dir="ltr"
                                                    />
                                                    <Input
                                                        placeholder="الجنسية"
                                                        value={passenger.nationality}
                                                        onChange={e => {
                                                            const newPassengers = [...additionalPassengers];
                                                            newPassengers[index] = { ...passenger, nationality: e.target.value };
                                                            setAdditionalPassengers(newPassengers);
                                                        }}
                                                    />
                                                    <Input
                                                        placeholder="رقم الجوال (اختياري)"
                                                        value={passenger.phone}
                                                        onChange={e => {
                                                            const newPassengers = [...additionalPassengers];
                                                            newPassengers[index] = { ...passenger, phone: e.target.value };
                                                            setAdditionalPassengers(newPassengers);
                                                        }}
                                                        dir="ltr"
                                                    />
                                                    <Select
                                                        value={passenger.gender}
                                                        onValueChange={v => {
                                                            const newPassengers = [...additionalPassengers];
                                                            newPassengers[index] = { ...passenger, gender: v };
                                                            setAdditionalPassengers(newPassengers);
                                                        }}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="الجنس" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="male">ذكر</SelectItem>
                                                            <SelectItem value="female">أنثى</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Discount and Notes */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Percent className="h-5 w-5" />
                                    الخصم والملاحظات
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>الخصم (ر.س)</Label>
                                    <Input
                                        type="number"
                                        min="0"
                                        value={formData.discount || ''}
                                        onChange={e => updateField('discount', parseFloat(e.target.value) || 0)}
                                        placeholder="0"
                                    />
                                    <p className="text-xs text-muted-foreground">أدخل قيمة الخصم بالريال السعودي (سيتم خصمه من الإجمالي)</p>
                                </div>
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2">
                                        <FileText className="h-4 w-4" />
                                        ملاحظات
                                    </Label>
                                    <Textarea
                                        value={formData.notes}
                                        onChange={e => updateField('notes', e.target.value)}
                                        placeholder="أي ملاحظات إضافية..."
                                        rows={3}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Button type="submit" className="w-full" size="lg" disabled={mutation.isPending}>
                            {mutation.isPending ? <Loader2 className="animate-spin ml-2" /> : <UserPlus className="ml-2 h-5 w-5" />}
                            تسجيل المعتمر
                        </Button>
                    </div>

                    {/* Left side - Summary */}
                    <div className="lg:col-span-1">
                        <Card className="sticky top-24 border-none shadow-lg">
                            <CardHeader className="bg-primary text-primary-foreground rounded-t-lg">
                                <CardTitle>ملخص الحجز</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-6">
                                {selectedTrip ? (
                                    <>
                                        <h3 className="font-bold text-lg text-primary">{selectedTrip.title}</h3>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Calendar className="h-4 w-4" />
                                                <span>{selectedTrip.departureDate} - {selectedTrip.returnDate}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Hotel className="h-4 w-4" />
                                                <span>{selectedTrip.hotelName}</span>
                                            </div>
                                            {(formData.departureCity || selectedTrip.departureCity) && (
                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                    <MapPin className="h-4 w-4" />
                                                    <span>{formData.departureCity || selectedTrip.departureCity}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Users className="h-4 w-4" />
                                                <span>
                                                    {formData.adultsCount} كبار
                                                    {formData.childrenCount > 0 && ` + ${formData.childrenCount} أطفال`}
                                                    {formData.infantsCount > 0 && ` + ${formData.infantsCount} رضع`}
                                                </span>
                                            </div>
                                        </div>

                                        <Separator />

                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span>نوع الغرفة:</span>
                                                <span className="font-medium">{getRoomTypeName(formData.roomType)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>سعر الفرد:</span>
                                                <span className="font-bold text-primary">{perPersonPrice} ر.س</span>
                                            </div>
                                            {privateRoomFee > 0 && (
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-muted-foreground">رسوم الغرفة الخاصة:</span>
                                                    <span className="text-secondary">+{privateRoomFee} ر.س</span>
                                                </div>
                                            )}
                                            {formData.madinahVisit && (
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-muted-foreground">زيارة المدينة:</span>
                                                    <span className="text-secondary">+{getMadinahVisitPrice() * payingPassengers} ر.س</span>
                                                </div>
                                            )}
                                            {formData.discount > 0 && (
                                                <>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-muted-foreground">الإجمالي قبل الخصم:</span>
                                                        <span>{subtotalPrice} ر.س</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm text-green-600">
                                                        <span>الخصم:</span>
                                                        <span>-{formData.discount} ر.س</span>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        <Separator />

                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-lg">الإجمالي:</span>
                                            <span className="font-bold text-2xl text-primary">{totalPrice} ر.س</span>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-muted-foreground text-center py-8">
                                        اختر رحلة لعرض التفاصيل
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>
        </div>
    );
}
