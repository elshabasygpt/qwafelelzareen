import Layout from "@/components/layout";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Hotel, Users, ArrowLeft, Loader2, Navigation } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";

type TripCityOption = {
  id: number;
  tripId: number;
  cityName: string;
  gatheringLocationUrl: string | null;
  price: string;
};

function TripCard({ trip }: { trip: any }) {
  const { data: cityOptions = [], isLoading: cityOptionsLoading } = useQuery({
    queryKey: ['tripCityOptions', trip.id],
    queryFn: () => api.tripCityOptions.getByTripId(trip.id),
  });

  const hasCityOptions = cityOptions.length > 0;
  const minPrice = hasCityOptions
    ? Math.min(...cityOptions.map((opt: TripCityOption) => parseFloat(opt.price)))
    : parseFloat(trip.price);

  return (
    <Card className="overflow-hidden group hover:shadow-xl transition-shadow duration-300 border-none shadow-md flex flex-col h-full">
      <div className="relative h-48 overflow-hidden">
        <img
          src={trip.image}
          alt={trip.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {trip.showPrice && (
          <div className="absolute top-4 right-4 bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm font-bold shadow-md">
            {hasCityOptions ? `من ${minPrice}` : trip.price} ر.س
          </div>
        )}
      </div>

      <CardHeader>
        <div className="flex justify-between items-start">
          <Badge variant="outline" className="mb-2 bg-primary/5 text-primary border-primary/20">
            {trip.daysCount} أيام
          </Badge>
          <span className="text-sm text-muted-foreground flex items-center gap-1">
            <Users className="w-3 h-3" />
            {trip.capacity} مقعد
          </span>
        </div>
        <CardTitle className="font-serif text-xl text-primary">{trip.title}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 flex-1">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4 text-secondary" />
          <span>من {formatDate(trip.departureDate)} إلى {formatDate(trip.returnDate)}</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Hotel className="w-4 h-4 text-secondary" />
          <span>الفندق: {trip.hotelName}</span>
        </div>

        {/* City Options */}
        {hasCityOptions ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-primary">
              <MapPin className="w-4 h-4" />
              <span>مدن الانطلاق المتاحة:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {cityOptions.map((option: TripCityOption) => (
                <div
                  key={option.id}
                  className="inline-flex items-center gap-1 bg-muted px-2 py-1 rounded-md text-xs"
                >
                  {option.gatheringLocationUrl ? (
                    <a
                      href={option.gatheringLocationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary hover:underline flex items-center gap-1"
                    >
                      <Navigation className="w-3 h-3" />
                      {option.cityName}
                    </a>
                  ) : (
                    <span className="font-medium">{option.cityName}</span>
                  )}
                  {trip.showPrice && (
                    <span className="text-secondary font-bold">({option.price} ر.س)</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 text-secondary" />
            <span>الانطلاق من: {
              trip.departureCity === 'Abha' ? 'أبها' :
                trip.departureCity === 'Jazan' ? 'جازان' :
                  trip.departureCity === 'Khamis Mushait' ? 'خميس مشيط' : trip.departureCity
            }</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-4 border-t bg-muted/20">
        <Button asChild className="w-full bg-primary hover:bg-primary/90 text-white gap-2 group-hover:bg-secondary group-hover:text-secondary-foreground transition-colors">
          <Link href={`/booking?tripId=${trip.id}`}>
            احجز الآن
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function Trips() {
  const [filterCity, setFilterCity] = useState<string>("all");

  const { data: trips, isLoading, error } = useQuery({
    queryKey: ['trips'],
    queryFn: api.trips.getAll,
  });

  const filteredTrips = !trips ? [] : filterCity === "all"
    ? trips
    : trips.filter(trip => trip.departureCity === filterCity);

  if (error) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold mb-4 text-destructive">حدث خطأ في تحميل الرحلات</h2>
          <p className="text-muted-foreground mb-4">يرجى المحاولة مرة أخرى</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-muted/30 py-12 min-h-screen">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold font-serif text-primary mb-2">رحلاتنا المتاحة</h1>
              <p className="text-muted-foreground">اختر الرحلة التي تناسبك واحجز مقعدك الآن</p>
            </div>

            <div className="w-full md:w-64">
              <Select value={filterCity} onValueChange={setFilterCity} disabled={isLoading}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="تصفية حسب مدينة المغادرة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع المدن</SelectItem>
                  <SelectItem value="Abha">أبها</SelectItem>
                  <SelectItem value="Khamis Mushait">خميس مشيط</SelectItem>
                  <SelectItem value="Jazan">جازان</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="mr-3 text-lg">جاري تحميل الرحلات...</span>
            </div>
          ) : filteredTrips.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-lg shadow-sm">
              <h3 className="text-xl font-bold text-muted-foreground">لا توجد رحلات متاحة حالياً لهذه المدينة</h3>
              <Button
                variant="link"
                onClick={() => setFilterCity("all")}
                className="mt-4 text-primary"
              >
                عرض جميع الرحلات
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up">
              {filteredTrips.map((trip, index) => (
                <div key={trip.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <TripCard trip={trip} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
