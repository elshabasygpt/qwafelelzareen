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
import { Calendar, Hotel, CheckCircle2, Loader2, Navigation, Bed, Users, Baby } from "lucide-react";
import { useState, useEffect } from "react";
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
  adultsCount: z.coerce.number().min(1, "يجب وجود شخص بالغ واحد على الأقل").max(10, "الحد الأقصى 10 أشخاص"),
  childrenCount: z.coerce.number().min(0, "لا يمكن أن يكون عدد الأطفال سالباً").max(10, "الحد الأقصى 10 أطفال"),
  infantsCount: z.coerce.number().min(0, "لا يمكن أن يكون عدد الرضع سالباً").max(5, "الحد الأقصى 5 رضع").default(0),
  departureCity: z.string().optional(),
  roomType: z.enum(["shared", "private"]).default("shared"),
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
    onError: (error: Error) => {
      toast({
        title: "خطأ في الحجز",
        description: error.message || "حدث خطأ أثناء عملية الحجز",
        variant: "destructive",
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
    }
  });

  const selectedCity = form.watch("departureCity");
  const selectedRoomType = form.watch("roomType");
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
        newAges.push(0);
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
    return trip ? parseFloat(trip.price) : 0;
  };

  const getPrivateRoomPrice = () => {
    if (!trip) return 0;
    if (trip.privateDoubleRoomPrice) return parseFloat(trip.privateDoubleRoomPrice);
    if (trip.privateTripleRoomPrice) return parseFloat(trip.privateTripleRoomPrice);
    return getBasePrice();
  };

  const getCurrentPrice = () => {
    if (!trip) return 0;
    
    if (selectedRoomType === "private") {
      return getPrivateRoomPrice();
    }
    return getBasePrice();
  };

  const currentPrice = getCurrentPrice();
  const payingPassengers = adultsCount + childrenCountValue;
  const totalPassengers = payingPassengers + infantsCountValue;
  const hasPrivateRoomOption = trip?.privateDoubleRoomPrice || trip?.privateTripleRoomPrice;

  const getRoomTypeName = (type: string) => {
    switch (type) {
      case "shared": return "غرفة مشتركة";
      case "private": return "غرفة خاصة";
      default: return "غرفة مشتركة";
    }
  };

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
      passengersCount: data.adultsCount + data.childrenCount + (data.infantsCount || 0),
      adultsCount: data.adultsCount,
      childrenCount: data.childrenCount,
      infantsCount: data.infantsCount || 0,
      childrenAges: childrenAgesStr,
      additionalPassengers: additionalPassengersStr,
      departureCity: data.departureCity || trip.departureCity,
      roomType: data.roomType,
    }, {
      onSuccess: () => {
        setConfirmedPrice(currentPrice);
        setBookingData(data);
        setIsSuccess(true);
        window.scrollTo(0, 0);
      }
    });
  };

  if (isSuccess && bookingData) {
    const payingPax = bookingData.adultsCount + bookingData.childrenCount;
    const totalPax = payingPax + (bookingData.infantsCount || 0);

    return (
      <Layout>
        <div className="min-h-screen bg-muted/30 py-12 flex items-center justify-center">
          <Card className="w-full max-w-lg border-none shadow-xl">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <CardTitle className="text-2xl font-serif text-green-700">تم الحجز بنجاح!</CardTitle>
              <CardDescription>شكراً لك، تم استلام طلب حجزك بنجاح</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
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
              </div>

              <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                <h4 className="font-bold text-primary mb-2 border-b pb-2">معلومات الحاجز</h4>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">الاسم:</span>
                  <span className="font-medium">{bookingData.fullName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">رقم الجوال:</span>
                  <span className="font-medium">{bookingData.phone}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">عدد الكبار:</span>
                  <span className="font-medium">{bookingData.adultsCount}</span>
                </div>
                {bookingData.childrenCount > 0 && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">عدد الأطفال:</span>
                      <span className="font-medium">{bookingData.childrenCount}</span>
                    </div>
                    {childrenAges.length > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">أعمار الأطفال:</span>
                        <span className="font-medium">{childrenAges.join('، ')} سنة</span>
                      </div>
                    )}
                  </>
                )}
                {bookingData.infantsCount && bookingData.infantsCount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">عدد الرضع (مجاناً):</span>
                    <span className="font-medium">{bookingData.infantsCount}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">إجمالي الركاب:</span>
                  <span className="font-medium">{totalPax}</span>
                </div>
              </div>

              {trip.showPrice && (
                <div className="flex justify-between items-center pt-4 border-t">
                  <span className="text-lg font-bold">الإجمالي:</span>
                  <span className="text-2xl font-bold text-secondary">{confirmedPrice * payingPax} ر.س</span>
                </div>
              )}

              <Button className="w-full" onClick={() => setLocation("/")}>العودة للرئيسية</Button>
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
                    <div className="flex justify-between items-center">
                      <span className="font-medium">سعر التذكرة</span>
                      <span className="font-bold text-xl text-primary">{currentPrice} ر.س</span>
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
                                
                                {hasPrivateRoomOption && (
                                  <div className="flex items-center space-x-2 space-x-reverse bg-muted/50 p-3 rounded-lg">
                                    <RadioGroupItem value="private" id="private" data-testid="radio-private-room" />
                                    <Label htmlFor="private" className="flex-1 cursor-pointer">
                                      <div className="flex justify-between items-center">
                                        <span className="font-medium">غرفة خاصة</span>
                                        {trip.showPrice && (
                                          <span className="text-secondary font-bold">{getPrivateRoomPrice()} ر.س</span>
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
                                      {Array.from({ length: 12 }).map((_, age) => (
                                        <SelectItem key={age} value={age.toString()}>
                                          {age === 0 ? 'أقل من سنة' : `${age} سنة`}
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
                        <div className="bg-primary/5 p-4 rounded-lg flex justify-between items-center mt-6">
                          <span className="text-lg font-bold">المبلغ الإجمالي المتوقع:</span>
                          <span className="text-3xl font-bold text-secondary">
                            {payingPassengers * currentPrice} ر.س
                          </span>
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
