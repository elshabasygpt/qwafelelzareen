import Layout from "@/components/layout";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Hotel, CheckCircle2, Loader2, Navigation, Bed, Users, Baby, Printer, User } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

type TripCityOption = {
  id: number;
  tripId: number;
  cityName: string;
  gatheringLocationUrl: string | null;
  price: string;
};

const bookingSchema = z.object({
  fullName: z.string().min(3, "الاسم يجب أن يكون 3 أحرف على الأقل"),
  nationalId: z.string().min(6, "رقم الهوية/الباسبور يجب أن يكون 6 أحرف على الأقل").max(15, "رقم الهوية/الباسبور يجب أن لا يتجاوز 15 حرف"),
  nationality: z.string().min(2, "يرجى تحديد الجنسية"),
  phone: z.string().regex(/^05\d{8}$/, "رقم الجوال يجب أن يبدأ بـ 05 ويتكون من 10 أرقام"),
  gender: z.enum(["male", "female"]).default("male"),
  familyStatus: z.enum(["single", "family"]).default("single"),
  adultsCount: z.coerce.number().min(1, "يجب وجود شخص بالغ واحد على الأقل").max(10, "الحد الأقصى 10 أشخاص"),
  childrenCount: z.coerce.number().min(0, "لا يمكن أن يكون عدد الأطفال سالباً").max(10, "الحد الأقصى 10 أطفال"),
  infantsCount: z.coerce.number().min(0, "لا يمكن أن يكون عدد الرضع سالباً").max(5, "الحد الأقصى 5 رضع").default(0),
  departureCity: z.string().optional(),
  roomType: z.enum(["shared", "private_single", "private_double", "private_triple"]).default("shared"),
  madinahVisit: z.boolean().default(false),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export default function Booking() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const tripId = Number(params.get("tripId"));
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingData, setBookingData] = useState<BookingFormValues | null>(null);
  const [confirmedPrice, setConfirmedPrice] = useState<number>(0);
  const [selectedCityOption, setSelectedCityOption] = useState<TripCityOption | null>(null);
  const [childrenAges, setChildrenAges] = useState<number[]>([]);
  const [additionalPassengers, setAdditionalPassengers] = useState<{ name: string; nationalId: string; nationality: string; phone: string }[]>([]);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const { data: trip, isLoading: tripLoading } = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => api.trips.getById(tripId),
    enabled: !!tripId,
  });

  const { data: cityOptions = [], isLoading: cityOptionsLoading } = useQuery({
    queryKey: ['tripCityOptions', tripId],
    queryFn: () => api.tripCityOptions.getByTripId(tripId),
    enabled: !!tripId,
  });

  const hasCityOptions = cityOptions.length > 0;
  const hasPrivateRooms = trip?.privateDoubleRoomPrice || trip?.privateTripleRoomPrice;

  const bookingMutation = useMutation({
    mutationFn: api.bookings.create,
    onSuccess: () => {
      toast({
        title: "تم الحجز بنجاح!",
        description: "شكراً لك، تم استلام طلب حجزك بنجاح",
      });
    },
    onError: (error: any) => {
      // Show the full error message from server which includes field names
      const errorMessage = error.message || "حدث خطأ أثناء عملية الحجز";
      toast({
        title: "خطأ في الحجز",
        description: (
          <div className="whitespace-pre-wrap text-right" dir="rtl">
            {errorMessage}
          </div>
        ),
        variant: "destructive",
        duration: 10000, // Show for 10 seconds so user can read the details
      });
    },
  });

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      adultsCount: 1,
      childrenCount: 0,
      infantsCount: 0,
      roomType: "shared",
      madinahVisit: false,
      gender: "male",
      familyStatus: "single",
    }
  });

  const selectedCity = form.watch("departureCity");
  const selectedRoomType = form.watch("roomType");
  const madinahVisitValue = form.watch("madinahVisit");
  const adultsCount = Number(form.watch("adultsCount")) || 1;
  const childrenCountValue = Number(form.watch("childrenCount")) || 0;
  const infantsCountValue = Number(form.watch("infantsCount")) || 0;

  useEffect(() => {
    if (selectedCity && cityOptions.length > 0) {
      const option = cityOptions.find((opt: TripCityOption) => opt.cityName === selectedCity);
      setSelectedCityOption(option || null);
    } else {
      setSelectedCityOption(null);
    }
  }, [selectedCity, cityOptions]);

  useEffect(() => {
    const newAges = [...childrenAges];
    if (childrenCountValue > childrenAges.length) {
      for (let i = childrenAges.length; i < childrenCountValue; i++) {
        newAges.push(2);
      }
    } else if (childrenCountValue < childrenAges.length) {
      newAges.length = childrenCountValue;
    }
    if (newAges.length !== childrenAges.length) {
      setChildrenAges(newAges);
    }
  }, [childrenCountValue, childrenAges.length]);

  useEffect(() => {
    const additionalCount = adultsCount - 1;
    const newPassengers = [...additionalPassengers];
    if (additionalCount > additionalPassengers.length) {
      for (let i = additionalPassengers.length; i < additionalCount; i++) {
        newPassengers.push({ name: "", nationalId: "", nationality: "", phone: "" });
      }
    } else if (additionalCount < additionalPassengers.length) {
      newPassengers.length = Math.max(0, additionalCount);
    }
    if (newPassengers.length !== additionalPassengers.length) {
      setAdditionalPassengers(newPassengers);
    }
  }, [adultsCount, additionalPassengers.length]);

  const handleChildAgeChange = (index: number, age: number) => {
    const newAges = [...childrenAges];
    newAges[index] = age;
    setChildrenAges(newAges);
  };

  const handleAdditionalPassengerChange = (index: number, field: 'name' | 'nationalId' | 'nationality' | 'phone', value: string) => {
    const newPassengers = [...additionalPassengers];
    newPassengers[index] = { ...newPassengers[index], [field]: value };
    setAdditionalPassengers(newPassengers);
  };

  const getBasePrice = () => {
    if (selectedCityOption) {
      return parseFloat(selectedCityOption.price);
    }
    return trip ? Number(trip.price) : 0;
  };

  const getPrivateRoomFlatFee = (type: string) => {
    if (!trip) return 0;
    switch (type) {
      case "private_single":
        return trip.privateSingleRoomPrice || 0;
      case "private_double":
        return trip.privateDoubleRoomPrice || 0;
      case "private_triple":
        return trip.privateTripleRoomPrice || 0;
      default:
        return 0;
    }
  };

  const getMadinahVisitPricePerPerson = () => {
    if (!trip || !trip.madinahVisitPrice) return 0;
    return trip.madinahVisitPrice || 0;
  };

  const getPerPersonPrice = () => {
    if (!trip) return 0;
    let price = getBasePrice();
    if (madinahVisitValue) {
      price += getMadinahVisitPricePerPerson();
    }
    return price;
  };

  const payingPassengers = adultsCount + childrenCountValue;
  const totalPassengers = payingPassengers + infantsCountValue;

  const perPersonPrice = getPerPersonPrice();
  const privateRoomFlatFee = getPrivateRoomFlatFee(selectedRoomType);
  const totalPrice = (perPersonPrice * payingPassengers) + privateRoomFlatFee;

  const getRoomTypeName = (type: string) => {
    switch (type) {
      case "shared": return "غرفة مشتركة";
      case "private_single": return "غرفة خاصة (فردي)";
      case "private_double": return "غرفة خاصة (ثنائي)";
      case "private_triple": return "غرفة خاصة (ثلاثي)";
      default: return "غرفة مشتركة";
    }
  };

  const hasAnyPrivateRoomOption = trip?.privateSingleRoomPrice || trip?.privateDoubleRoomPrice || trip?.privateTripleRoomPrice;
  const hasMadinahVisitOption = trip?.madinahVisitPrice;

  if (tripLoading || cityOptionsLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">جاري تحميل بيانات الرحلة...</p>
        </div>
      </Layout>
    );
  }

  if (!trip) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">الرحلة غير موجودة</h2>
          <Button onClick={() => setLocation("/trips")}>العودة للرحلات</Button>
        </div>
      </Layout>
    );
  }

  const onSubmit = (data: BookingFormValues) => {
    const childrenAgesStr = childrenAges.length > 0 ? childrenAges.join(',') : undefined;
    const additionalPassengersStr = additionalPassengers.length > 0
      ? JSON.stringify(additionalPassengers.filter(p => p.name.trim() || p.nationalId.trim()))
      : undefined;

    bookingMutation.mutate({
      tripId,
      customerName: data.fullName,
      nationalId: data.nationalId,
      nationality: data.nationality,
      phone: data.phone,
      gender: data.gender,
      familyStatus: data.familyStatus,
      passengersCount: data.adultsCount + data.childrenCount + (data.infantsCount || 0),
      adultsCount: data.adultsCount,
      childrenCount: data.childrenCount,
      infantsCount: data.infantsCount || 0,
      childrenAges: childrenAgesStr,
      additionalPassengers: additionalPassengersStr,
      departureCity: data.departureCity || trip.departureCity,
      roomType: data.roomType,
      madinahVisit: data.madinahVisit ? 1 : 0,
    }, {
      onSuccess: () => {
        setConfirmedPrice(totalPrice);
        setBookingData(data);
        setIsSuccess(true);
        window.scrollTo(0, 0);
      }
    });
  };

  const handlePrint = () => {
    if (invoiceRef.current) {
      const printContent = invoiceRef.current.innerHTML;
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html dir="rtl" lang="ar">
          <head>
            <meta charset="UTF-8">
            <title>فاتورة الحجز - قوافل الزائرين</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap');
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { 
                font-family: 'Cairo', sans-serif; 
                padding: 0; 
                direction: rtl; 
                background: #fff;
                color: #333;
              }
              .invoice-container { 
                max-width: 700px; 
                margin: 0 auto; 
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
              .logo-section {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 16px;
                margin-bottom: 12px;
              }
              .logo-section img {
                width: 70px;
                height: 70px;
                border-radius: 50%;
                border: 3px solid #D4AF37;
                background: white;
                object-fit: contain;
                padding: 5px;
              }
              .company-name {
                font-size: 28px;
                font-weight: 700;
                color: #D4AF37;
                text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
              }
              .invoice-title {
                font-size: 18px;
                opacity: 0.9;
                margin-top: 8px;
              }
              .invoice-number {
                background: rgba(255,255,255,0.2);
                display: inline-block;
                padding: 4px 16px;
                border-radius: 20px;
                font-size: 14px;
                margin-top: 12px;
              }
              .invoice-body {
                padding: 24px;
              }
              .section { 
                background: #F8FAFC; 
                padding: 20px; 
                border-radius: 12px; 
                margin-bottom: 20px;
                border: 1px solid #E2E8F0;
              }
              .section-title { 
                color: #1E3A8A; 
                font-weight: 700; 
                font-size: 16px;
                margin-bottom: 16px; 
                border-bottom: 2px solid #D4AF37; 
                padding-bottom: 10px;
                display: flex;
                align-items: center;
                gap: 8px;
              }
              .section-title::before {
                content: '';
                width: 4px;
                height: 20px;
                background: #D4AF37;
                border-radius: 2px;
              }
              .row { 
                display: flex; 
                justify-content: space-between; 
                padding: 8px 0; 
                font-size: 14px;
                border-bottom: 1px dashed #E2E8F0;
              }
              .row:last-child { border-bottom: none; }
              .row .label { color: #64748B; }
              .row .value { font-weight: 600; color: #1E293B; }
              .passenger-card { 
                background: #fff; 
                border: 2px solid #E2E8F0; 
                border-radius: 10px; 
                padding: 16px; 
                margin-bottom: 12px;
                transition: all 0.3s;
              }
              .passenger-card.main {
                border-color: #1E3A8A;
                background: linear-gradient(135deg, #EFF6FF 0%, #fff 100%);
              }
              .passenger-card .title {
                font-weight: 700;
                color: #1E3A8A;
                font-size: 15px;
                margin-bottom: 12px;
                display: flex;
                align-items: center;
                gap: 8px;
              }
              .passenger-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 8px;
              }
              .passenger-grid .item {
                font-size: 13px;
              }
              .passenger-grid .item-label {
                color: #64748B;
              }
              .passenger-grid .item-value {
                font-weight: 600;
                color: #1E293B;
              }
              .total-section { 
                background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%);
                color: white;
                padding: 20px 24px;
                display: flex; 
                justify-content: space-between; 
                align-items: center;
              }
              .total-label { font-size: 20px; font-weight: 700; }
              .total-value { 
                font-size: 32px; 
                font-weight: 700; 
                color: #D4AF37;
                text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
              }
              .invoice-footer {
                background: #F1F5F9;
                padding: 20px;
                text-align: center;
                border-top: 2px solid #E2E8F0;
              }
              .blessing {
                font-size: 20px;
                font-weight: 700;
                color: #1E3A8A;
                margin-bottom: 8px;
              }
              .blessing-sub {
                font-size: 14px;
                color: #64748B;
              }
              .footer-contact {
                margin-top: 16px;
                padding-top: 16px;
                border-top: 1px solid #E2E8F0;
                font-size: 12px;
                color: #64748B;
              }
              .date-stamp {
                font-size: 12px;
                color: #94A3B8;
                margin-top: 8px;
              }
              @media print { 
                body { padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                .invoice-container { border: 2px solid #1E3A8A; box-shadow: none; }
              }
            </style>
          </head>
          <body>
            <div class="invoice-container">
              <div class="invoice-header">
                <div class="logo-section">
                  <img src="/uploads/1765807799078-437726329.png" alt="Logo" onerror="this.style.display='none'" />
                  <span class="company-name">قوافل الزائرين</span>
                </div>
                <div class="invoice-title">فاتورة حجز رحلة عمرة</div>
                <div class="invoice-number">رقم الحجز: #${Date.now().toString().slice(-6)}</div>
              </div>
              <div class="invoice-body">
                ${printContent}
              </div>
              <div class="total-section" style="display: ${trip.showPrice ? 'flex' : 'none'}">
                <span class="total-label">المبلغ الإجمالي</span>
                <span class="total-value">${confirmedPrice} ر.س</span>
              </div>
              <div class="invoice-footer">
                <div class="blessing">🕋 عمرة مقبولة وذنب مغفور 🤲</div>
                <div class="blessing-sub">نسأل الله أن يتقبل منكم ويبارك في رحلتكم</div>
                <div class="footer-contact">
                  قوافل الزائرين للنقل والعمرة | المملكة العربية السعودية
                </div>
                <div class="date-stamp">تاريخ الطباعة: ${new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
          </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  if (isSuccess && bookingData) {
    const payingPax = bookingData.adultsCount + bookingData.childrenCount;
    const totalPax = payingPax + (bookingData.infantsCount || 0);

    return (
      <Layout>
        <div className="min-h-screen bg-muted/30 py-12 flex items-center justify-center">
          <Card className="w-full max-w-2xl border-none shadow-xl">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <CardTitle className="text-2xl font-serif text-green-700">تم الحجز بنجاح!</CardTitle>
              <CardDescription>شكراً لك، تم استلام طلب حجزك بنجاح</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div ref={invoiceRef}>
                <div className="header" style={{ display: 'none' }}>
                  <h1>قوافل الزائرين</h1>
                  <p>فاتورة حجز رحلة عمرة</p>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                  <h4 className="font-bold text-primary mb-2 border-b pb-2">تفاصيل الرحلة</h4>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">الرحلة:</span>
                    <span className="font-medium">{trip.title}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">التاريخ:</span>
                    <span className="font-medium">{trip.departureDate} - {trip.returnDate}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">الفندق:</span>
                    <span className="font-medium">{trip.hotelName}</span>
                  </div>
                  {bookingData.departureCity && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">مدينة الانطلاق:</span>
                      <span className="font-medium">{bookingData.departureCity}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">نوع الغرفة:</span>
                    <span className="font-medium">{getRoomTypeName(bookingData.roomType)}</span>
                  </div>
                  {bookingData.madinahVisit && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">زيارة المدينة المنورة:</span>
                      <span className="font-medium text-green-600">نعم</span>
                    </div>
                  )}
                </div>

                <div className="bg-muted/50 p-4 rounded-lg space-y-3 mt-4">
                  <h4 className="font-bold text-primary mb-2 border-b pb-2 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    قائمة الركاب ({totalPax} راكب)
                  </h4>

                  <div className="space-y-3">
                    <div className="bg-white border border-primary/20 p-3 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-4 h-4 text-primary" />
                        <span className="font-bold text-primary">الحاجز الرئيسي</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">الاسم: </span>
                          <span className="font-medium">{bookingData.fullName}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">رقم الهوية: </span>
                          <span className="font-medium">{bookingData.nationalId}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">الجنسية: </span>
                          <span className="font-medium">{bookingData.nationality}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">الجوال: </span>
                          <span className="font-medium">{bookingData.phone}</span>
                        </div>
                      </div>
                    </div>

                    {additionalPassengers.filter(p => p.name.trim()).map((passenger, index) => (
                      <div key={index} className="bg-white border border-muted p-3 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">راكب {index + 2}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">الاسم: </span>
                            <span className="font-medium">{passenger.name}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">رقم الهوية: </span>
                            <span className="font-medium">{passenger.nationalId}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">الجنسية: </span>
                            <span className="font-medium">{passenger.nationality}</span>
                          </div>
                          {passenger.phone && (
                            <div>
                              <span className="text-muted-foreground">الجوال: </span>
                              <span className="font-medium">{passenger.phone}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {bookingData.childrenCount > 0 && (
                      <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Users className="w-4 h-4 text-blue-600" />
                          <span className="font-medium text-blue-700">الأطفال ({bookingData.childrenCount})</span>
                        </div>
                        {childrenAges.length > 0 && (
                          <div className="text-sm text-blue-600">
                            أعمار الأطفال: {childrenAges.join('، ')} سنة
                          </div>
                        )}
                      </div>
                    )}

                    {bookingData.infantsCount && bookingData.infantsCount > 0 && (
                      <div className="bg-purple-50 border border-purple-200 p-3 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Baby className="w-4 h-4 text-purple-600" />
                          <span className="font-medium text-purple-700">الرضع ({bookingData.infantsCount}) - مجاناً</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {trip.showPrice && (
                  <div className="flex justify-between items-center pt-4 border-t mt-4">
                    <span className="text-lg font-bold">الإجمالي:</span>
                    <span className="text-2xl font-bold text-secondary">{confirmedPrice} ر.س</span>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={handlePrint}
                  data-testid="button-print-invoice"
                >
                  <Printer className="w-4 h-4" />
                  طباعة الفاتورة
                </Button>
                <Button className="flex-1" onClick={() => setLocation("/")}>العودة للرئيسية</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-muted/30 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Trip Summary Side */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24 border-none shadow-lg">
                <CardHeader className="bg-primary text-primary-foreground rounded-t-lg">
                  <CardTitle className="font-serif text-xl">ملخص الرحلة</CardTitle>
                </CardHeader>
                <div className="h-48 overflow-hidden">
                  <img src={trip.image} alt={trip.title} className="w-full h-full object-cover" />
                </div>
                <CardContent className="space-y-4 pt-6">
                  <h3 className="font-bold text-lg text-primary">{trip.title}</h3>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 text-secondary" />
                      <span>{trip.departureDate} - {trip.returnDate}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Hotel className="w-4 h-4 text-secondary" />
                      <span>{trip.hotelName}</span>
                    </div>
                    {selectedCityOption && selectedCityOption.gatheringLocationUrl && (
                      <a
                        href={selectedCityOption.gatheringLocationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 text-sm text-primary hover:underline"
                      >
                        <Navigation className="w-4 h-4 text-secondary" />
                        <span>موقع التجمع</span>
                      </a>
                    )}
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Bed className="w-4 h-4 text-secondary" />
                      <span>{getRoomTypeName(selectedRoomType)}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Users className="w-4 h-4 text-secondary" />
                      <span>{adultsCount} كبار{childrenCountValue > 0 ? ` + ${childrenCountValue} أطفال` : ''}{infantsCountValue > 0 ? ` + ${infantsCountValue} رضع` : ''}</span>
                    </div>
                  </div>

                  <Separator />

                  {trip.showPrice && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">سعر الفرد</span>
                        <span className="font-bold text-primary">{perPersonPrice} ر.س</span>
                      </div>
                      {privateRoomFlatFee > 0 && (
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">رسوم الغرفة الخاصة</span>
                          <span className="font-medium text-secondary">+{privateRoomFlatFee} ر.س</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center border-t pt-2">
                        <span className="font-bold">الإجمالي</span>
                        <span className="font-bold text-xl text-primary">{totalPrice} ر.س</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Booking Form */}
            <div className="lg:col-span-2">
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="font-serif text-2xl text-primary">إتمام الحجز</CardTitle>
                  <CardDescription>يرجى تعبئة البيانات التالية لإتمام عملية الحجز</CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      {/* City Selection if multiple cities available */}
                      {hasCityOptions && (
                        <FormField
                          control={form.control}
                          name="departureCity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>مدينة الانطلاق</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-departure-city">
                                    <SelectValue placeholder="اختر مدينة الانطلاق" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {cityOptions.map((option: TripCityOption) => (
                                    <SelectItem key={option.id} value={option.cityName}>
                                      {option.cityName} {trip.showPrice && `(${option.price} ر.س)`}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      {/* Room Type Selection - Always shown */}
                      <FormField
                        control={form.control}
                        name="roomType"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="text-base font-medium">نوع الغرفة</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-col space-y-2"
                              >
                                <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg">
                                  <RadioGroupItem value="shared" id="shared" data-testid="radio-shared-room" />
                                  <Label htmlFor="shared" className="flex-1 cursor-pointer">
                                    <div className="flex justify-between items-center">
                                      <span className="font-medium">غرفة مشتركة</span>
                                      {trip.showPrice && (
                                        <span className="text-secondary font-bold">{getBasePrice()} ر.س</span>
                                      )}
                                    </div>
                                  </Label>
                                </div>

                                {trip?.privateSingleRoomPrice && (
                                  <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg">
                                    <RadioGroupItem value="private_single" id="private_single" data-testid="radio-private-single" />
                                    <Label htmlFor="private_single" className="flex-1 cursor-pointer">
                                      <div className="flex justify-between items-center">
                                        <span className="font-medium">غرفة خاصة (فردي)</span>
                                        {trip.showPrice && (
                                          <span className="text-secondary font-bold">+{trip.privateSingleRoomPrice} ر.س</span>
                                        )}
                                      </div>
                                    </Label>
                                  </div>
                                )}

                                {trip?.privateDoubleRoomPrice && (
                                  <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg">
                                    <RadioGroupItem value="private_double" id="private_double" data-testid="radio-private-double" />
                                    <Label htmlFor="private_double" className="flex-1 cursor-pointer">
                                      <div className="flex justify-between items-center">
                                        <span className="font-medium">غرفة خاصة (ثنائي)</span>
                                        {trip.showPrice && (
                                          <span className="text-secondary font-bold">+{trip.privateDoubleRoomPrice} ر.س</span>
                                        )}
                                      </div>
                                    </Label>
                                  </div>
                                )}

                                {trip?.privateTripleRoomPrice && (
                                  <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg">
                                    <RadioGroupItem value="private_triple" id="private_triple" data-testid="radio-private-triple" />
                                    <Label htmlFor="private_triple" className="flex-1 cursor-pointer">
                                      <div className="flex justify-between items-center">
                                        <span className="font-medium">غرفة خاصة (ثلاثي)</span>
                                        {trip.showPrice && (
                                          <span className="text-secondary font-bold">+{trip.privateTripleRoomPrice} ر.س</span>
                                        )}
                                      </div>
                                    </Label>
                                  </div>
                                )}
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Madinah Visit Option */}
                      {hasMadinahVisitOption && (
                        <FormField
                          control={form.control}
                          name="madinahVisit"
                          render={({ field }) => (
                            <FormItem className="flex items-center justify-between bg-muted/50 p-4 rounded-lg">
                              <div className="flex items-center gap-3">
                                <input
                                  type="checkbox"
                                  id="madinahVisit"
                                  checked={field.value}
                                  onChange={field.onChange}
                                  className="w-5 h-5 accent-primary"
                                  data-testid="checkbox-madinah-visit"
                                />
                                <Label htmlFor="madinahVisit" className="font-medium cursor-pointer">
                                  زيارة المدينة المنورة
                                </Label>
                              </div>
                              {trip.showPrice && (
                                <span className="text-secondary font-bold">+{getMadinahVisitPricePerPerson()} ر.س/للفرد</span>
                              )}
                            </FormItem>
                          )}
                        />
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>الاسم الرباعي</FormLabel>
                              <FormControl>
                                <Input placeholder="الاسم كما في الهوية" {...field} data-testid="input-full-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="nationalId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>رقم الهوية / الإقامة / الباسبور</FormLabel>
                              <FormControl>
                                <Input placeholder="رقم الهوية أو الباسبور" {...field} data-testid="input-national-id" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="nationality"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>الجنسية</FormLabel>
                              <FormControl>
                                <Input placeholder="مثال: سعودي" {...field} data-testid="input-nationality" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>رقم الجوال</FormLabel>
                              <FormControl>
                                <Input placeholder="05xxxxxxxx" {...field} data-testid="input-phone" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Gender and Family Status */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="gender"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel className="text-base font-medium">الجنس</FormLabel>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                  className="flex gap-4"
                                >
                                  <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg flex-1">
                                    <RadioGroupItem value="male" id="male" data-testid="radio-male" />
                                    <Label htmlFor="male" className="cursor-pointer font-medium">ذكر</Label>
                                  </div>
                                  <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg flex-1">
                                    <RadioGroupItem value="female" id="female" data-testid="radio-female" />
                                    <Label htmlFor="female" className="cursor-pointer font-medium">أنثى</Label>
                                  </div>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="familyStatus"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel className="text-base font-medium">الحالة الاجتماعية</FormLabel>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                  className="flex gap-4"
                                >
                                  <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg flex-1">
                                    <RadioGroupItem value="single" id="single" data-testid="radio-single" />
                                    <Label htmlFor="single" className="cursor-pointer font-medium">عازب</Label>
                                  </div>
                                  <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg flex-1">
                                    <RadioGroupItem value="family" id="family" data-testid="radio-family" />
                                    <Label htmlFor="family" className="cursor-pointer font-medium">عائلة</Label>
                                  </div>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Passengers Section */}
                      <div className="bg-muted/30 p-4 rounded-lg space-y-4">
                        <h4 className="font-bold text-primary flex items-center gap-2">
                          <Users className="w-5 h-5" />
                          عدد الركاب
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="adultsCount"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="flex items-center gap-2">
                                  <Users className="w-4 h-4" />
                                  عدد الكبار (12 سنة فأكثر)
                                </FormLabel>
                                <FormControl>
                                  <Input type="number" min="1" max="10" {...field} data-testid="input-adults-count" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="childrenCount"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="flex items-center gap-2">
                                  <Baby className="w-4 h-4" />
                                  عدد الأطفال (2-12 سنة)
                                </FormLabel>
                                <FormControl>
                                  <Input type="number" min="0" max="10" {...field} data-testid="input-children-count" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="infantsCount"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="flex items-center gap-2">
                                  <Baby className="w-4 h-4" />
                                  عدد الرضع (أقل من سنتين) - مجاناً
                                </FormLabel>
                                <FormControl>
                                  <Input type="number" min="0" max="5" {...field} data-testid="input-infants-count" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* Children Ages */}
                        {childrenCountValue > 0 && (
                          <div className="space-y-3 pt-2">
                            <Label className="text-sm font-medium">أعمار الصغار</Label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              {Array.from({ length: childrenCountValue }).map((_, index) => (
                                <div key={index} className="space-y-1">
                                  <Label className="text-xs text-muted-foreground">طفل {index + 1}</Label>
                                  <Select
                                    value={childrenAges[index]?.toString() || "0"}
                                    onValueChange={(value) => handleChildAgeChange(index, parseInt(value))}
                                  >
                                    <SelectTrigger data-testid={`select-child-age-${index}`}>
                                      <SelectValue placeholder="العمر" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {Array.from({ length: 11 }, (_, i) => i + 2).map((age) => (
                                        <SelectItem key={age} value={age.toString()}>
                                          {`${age} سنة`}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Additional Adults Details */}
                        {additionalPassengers.length > 0 && (
                          <div className="space-y-4 pt-4 border-t">
                            <Label className="text-sm font-medium text-primary">بيانات الركاب الإضافيين</Label>
                            {additionalPassengers.map((passenger, index) => (
                              <div key={index} className="bg-muted/30 p-3 rounded-lg space-y-3">
                                <Label className="text-sm font-bold">راكب {index + 2}</Label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">الاسم الرباعي</Label>
                                    <Input
                                      placeholder="الاسم كما في الهوية"
                                      value={passenger.name}
                                      onChange={(e) => handleAdditionalPassengerChange(index, 'name', e.target.value)}
                                      data-testid={`input-passenger-name-${index}`}
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">رقم الهوية / الإقامة / الباسبور</Label>
                                    <Input
                                      placeholder="10xxxxxxxxx"
                                      value={passenger.nationalId}
                                      onChange={(e) => handleAdditionalPassengerChange(index, 'nationalId', e.target.value)}
                                      data-testid={`input-passenger-id-${index}`}
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">الجنسية</Label>
                                    <Input
                                      placeholder="مثال: سعودي"
                                      value={passenger.nationality}
                                      onChange={(e) => handleAdditionalPassengerChange(index, 'nationality', e.target.value)}
                                      data-testid={`input-passenger-nationality-${index}`}
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">رقم الجوال</Label>
                                    <Input
                                      placeholder="05xxxxxxxx"
                                      value={passenger.phone}
                                      onChange={(e) => handleAdditionalPassengerChange(index, 'phone', e.target.value)}
                                      data-testid={`input-passenger-phone-${index}`}
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {trip.showPrice && (
                        <div className="bg-primary/5 p-4 rounded-lg mt-6">
                          <div className="flex justify-between items-center">
                            <span className="text-lg font-bold">المبلغ الإجمالي المتوقع:</span>
                            <span className="text-3xl font-bold text-secondary">
                              {totalPrice} ر.س
                            </span>
                          </div>
                          <div className="text-sm text-muted-foreground mt-2 space-y-1">
                            <div className="flex justify-between">
                              <span>({payingPassengers} راكب × {perPersonPrice} ر.س)</span>
                              <span>{payingPassengers * perPersonPrice} ر.س</span>
                            </div>
                            {privateRoomFlatFee > 0 && (
                              <div className="flex justify-between">
                                <span>رسوم الغرفة الخاصة</span>
                                <span>+{privateRoomFlatFee} ر.س</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <Button
                        type="submit"
                        size="lg"
                        className="w-full bg-primary hover:bg-primary/90 text-lg py-6"
                        disabled={bookingMutation.isPending}
                        data-testid="button-confirm-booking"
                      >
                        {bookingMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin ml-2" />
                            جاري الحجز...
                          </>
                        ) : (
                          'تأكيد الحجز'
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
