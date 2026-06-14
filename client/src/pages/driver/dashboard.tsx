import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    Bus, MapPin, Users, Clock, LogOut, Settings,
    AlertCircle, Navigation, Globe, ChevronLeft, ChevronRight
} from "lucide-react";
import { changeLanguage, languageNames, isRTL } from "@/i18n";
import "@/i18n";

interface Driver {
    id: number;
    fullName: string;
    phone: string;
    languagePreference: string;
}

interface BusTrip {
    id: number;
    busNumber: string;
    departureDate: string;
    departureTime?: string;
    fromLocation: string;
    toLocation: string;
    pilgrimsCount: number;
    status: string;
}

export default function DriverDashboard() {
    const { t, i18n } = useTranslation();
    const [, setLocation] = useLocation();
    const [driver, setDriver] = useState<Driver | null>(null);

    // Check authentication
    useEffect(() => {
        const driverInfo = localStorage.getItem("driverInfo");
        if (!driverInfo) {
            setLocation("/driver/login");
            return;
        }
        setDriver(JSON.parse(driverInfo));
    }, [setLocation]);

    // Fetch driver's trips
    const { data: trips, isLoading } = useQuery<BusTrip[]>({
        queryKey: ["driverTrips", driver?.id],
        queryFn: async () => {
            const token = localStorage.getItem("driverToken");
            const response = await fetch("/api/driver/trips", {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!response.ok) throw new Error("Failed to fetch trips");
            return response.json();
        },
        enabled: !!driver
    });

    const handleLogout = () => {
        localStorage.removeItem("driverToken");
        localStorage.removeItem("driverInfo");
        setLocation("/driver/login");
    };

    const handleLanguageChange = (lang: string) => {
        changeLanguage(lang);
    };

    const getStatusBadge = (status: string) => {
        const statusColors: Record<string, string> = {
            scheduled: "bg-blue-100 text-blue-700",
            in_progress: "bg-green-100 text-green-700",
            completed: "bg-gray-100 text-gray-700",
            cancelled: "bg-red-100 text-red-700"
        };
        const statusKey = status.replace("_", "") as keyof typeof t;
        return (
            <Badge className={statusColors[status] || "bg-gray-100"}>
                {t(`tripStatus.${status.replace("_", "")}`)}
            </Badge>
        );
    };

    const rtl = isRTL(i18n.language);
    const ChevronIcon = rtl ? ChevronLeft : ChevronRight;

    return (
        <div
            className="min-h-screen bg-gray-50"
            style={{ direction: rtl ? 'rtl' : 'ltr' }}
        >
            {/* Header */}
            <header className="bg-primary text-white sticky top-0 z-50 shadow-lg">
                <div className="container mx-auto px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                <Bus className="w-6 h-6" />
                            </div>
                            <div>
                                <h1 className="font-bold text-lg">{driver?.fullName}</h1>
                                <p className="text-white/70 text-sm">{t("driver.dashboard")}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Language Selector */}
                            <Select value={i18n.language} onValueChange={handleLanguageChange}>
                                <SelectTrigger className="w-auto gap-1 bg-white/10 border-white/20 text-white">
                                    <Globe className="w-4 h-4" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(languageNames).map(([code, name]) => (
                                        <SelectItem key={code} value={code}>{name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {/* Logout */}
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleLogout}
                                className="text-white hover:bg-white/20"
                            >
                                <LogOut className="w-5 h-5" />
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                    {t("driver.myTrips")}
                </h2>

                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
                    </div>
                ) : trips && trips.length > 0 ? (
                    <div className="space-y-4">
                        {trips.map((trip) => (
                            <Link key={trip.id} href={`/driver/trip/${trip.id}`}>
                                <Card className="cursor-pointer hover:shadow-md transition-shadow border-r-4 border-r-primary">
                                    <CardContent className="p-4">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                                    <Bus className="w-5 h-5 text-primary" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900">{t("driver.busNumber")}: {trip.busNumber}</p>
                                                    <p className="text-sm text-gray-500">{trip.departureDate}</p>
                                                </div>
                                            </div>
                                            {getStatusBadge(trip.status)}
                                        </div>

                                        <div className="flex items-center gap-2 text-gray-600 mb-2">
                                            <MapPin className="w-4 h-4 text-green-500" />
                                            <span>{trip.fromLocation}</span>
                                            <ChevronIcon className="w-4 h-4" />
                                            <MapPin className="w-4 h-4 text-red-500" />
                                            <span>{trip.toLocation}</span>
                                        </div>

                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <span className="flex items-center gap-1">
                                                <Users className="w-4 h-4" />
                                                {trip.pilgrimsCount} {t("driver.pilgrimsCount")}
                                            </span>
                                            {trip.departureTime && (
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    {trip.departureTime}
                                                </span>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <Card className="text-center py-12">
                        <CardContent>
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Bus className="w-8 h-8 text-gray-400" />
                            </div>
                            <p className="text-gray-500 text-lg">{t("driver.noTrips")}</p>
                        </CardContent>
                    </Card>
                )}
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg">
                <div className="flex justify-around py-2">
                    <Link href="/driver/dashboard">
                        <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
                            <Bus className="w-5 h-5 text-primary" />
                            <span className="text-xs">{t("driver.myTrips")}</span>
                        </Button>
                    </Link>
                    <Link href="/driver/alerts">
                        <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
                            <AlertCircle className="w-5 h-5" />
                            <span className="text-xs">{t("alerts.title")}</span>
                        </Button>
                    </Link>
                    <Link href="/driver/settings">
                        <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
                            <Settings className="w-5 h-5" />
                            <span className="text-xs">{t("settings.title")}</span>
                        </Button>
                    </Link>
                </div>
            </nav>
        </div>
    );
}
