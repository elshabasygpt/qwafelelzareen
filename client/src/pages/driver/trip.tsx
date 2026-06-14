import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
    Bus, MapPin, Users, Clock, ArrowRight, ArrowLeft, Navigation,
    Phone, User, Flag, CheckCircle, XCircle, AlertTriangle, ChevronDown
} from "lucide-react";
import { isRTL } from "@/i18n";
import "@/i18n";

interface CollectionPoint {
    id: number;
    name: string;
    locationUrl?: string;
    expectedTime?: string;
    expectedPassengers: number;
    orderIndex: number;
    status: string;
    pilgrims?: Pilgrim[];
}

interface Pilgrim {
    id: number;
    fullName: string;
    nationalId: string;
    phone: string;
    nationality: string;
    delegateName?: string;
    notes?: string;
    boardingStatus?: string;
}

interface TripDetails {
    id: number;
    busNumber: string;
    departureDate: string;
    departureTime?: string;
    fromLocation: string;
    toLocation: string;
    pilgrimsCount: number;
    status: string;
    collectionPoints: CollectionPoint[];
}

export default function DriverTripDetails() {
    const { t, i18n } = useTranslation();
    const [, setLocation] = useLocation();
    const params = useParams<{ id: string }>();
    const tripId = params.id;
    const queryClient = useQueryClient();
    const [selectedPoint, setSelectedPoint] = useState<CollectionPoint | null>(null);
    const [expandedPoints, setExpandedPoints] = useState<number[]>([]);

    // Fetch trip details
    const { data: trip, isLoading } = useQuery<TripDetails>({
        queryKey: ["driverTrip", tripId],
        queryFn: async () => {
            const token = localStorage.getItem("driverToken");
            const response = await fetch(`/api/driver/trips/${tripId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!response.ok) throw new Error("Failed to fetch trip");
            return response.json();
        }
    });

    // Record boarding mutation
    const boardingMutation = useMutation({
        mutationFn: async (data: { pilgrimId: number; status: string }) => {
            const token = localStorage.getItem("driverToken");
            // Get current GPS location
            let gpsLatitude, gpsLongitude;
            if (navigator.geolocation) {
                const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject);
                }).catch(() => null);
                if (position) {
                    gpsLatitude = position.coords.latitude;
                    gpsLongitude = position.coords.longitude;
                }
            }

            const response = await fetch("/api/driver/boarding", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...data,
                    tripId: parseInt(tripId!),
                    gpsLatitude,
                    gpsLongitude
                })
            });
            if (!response.ok) throw new Error("Failed to record boarding");
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["driverTrip", tripId] });
        }
    });

    const togglePoint = (pointId: number) => {
        setExpandedPoints(prev =>
            prev.includes(pointId)
                ? prev.filter(id => id !== pointId)
                : [...prev, pointId]
        );
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "boarded": return <CheckCircle className="w-5 h-5 text-green-500" />;
            case "absent": return <XCircle className="w-5 h-5 text-red-500" />;
            case "problem": return <AlertTriangle className="w-5 h-5 text-orange-500" />;
            default: return <User className="w-5 h-5 text-gray-400" />;
        }
    };

    const rtl = isRTL(i18n.language);
    const ArrowIcon = rtl ? ArrowLeft : ArrowRight;

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
        );
    }

    if (!trip) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-500">{t("common.error")}</p>
            </div>
        );
    }

    return (
        <div
            className="min-h-screen bg-gray-50 pb-20"
            style={{ direction: rtl ? 'rtl' : 'ltr' }}
        >
            {/* Header */}
            <header className="bg-primary text-white sticky top-0 z-50 shadow-lg">
                <div className="container mx-auto px-4 py-3">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setLocation("/driver/dashboard")}
                            className="text-white hover:bg-white/20"
                        >
                            {rtl ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
                        </Button>
                        <div>
                            <h1 className="font-bold text-lg">{t("driver.tripDetails")}</h1>
                            <p className="text-white/70 text-sm">{t("driver.busNumber")}: {trip.busNumber}</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-4">
                {/* Trip Info Card */}
                <Card className="mb-4">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2 text-gray-600">
                                <MapPin className="w-4 h-4 text-green-500" />
                                <span>{trip.fromLocation}</span>
                                <ArrowIcon className="w-4 h-4" />
                                <MapPin className="w-4 h-4 text-red-500" />
                                <span>{trip.toLocation}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {trip.departureDate} {trip.departureTime && `- ${trip.departureTime}`}
                            </span>
                            <span className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                {trip.pilgrimsCount}
                            </span>
                        </div>
                    </CardContent>
                </Card>

                {/* Collection Points */}
                <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-primary" />
                    {t("collectionPoints.title")}
                </h2>

                <div className="space-y-3">
                    {trip.collectionPoints?.map((point, index) => (
                        <Card key={point.id} className="overflow-hidden">
                            <CardHeader
                                className="p-3 cursor-pointer hover:bg-gray-50"
                                onClick={() => togglePoint(point.id)}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
                                            {point.orderIndex}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{point.name}</p>
                                            <p className="text-sm text-gray-500">
                                                {point.expectedTime && `${t("collectionPoints.expectedTime")}: ${point.expectedTime}`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline">
                                            <Users className="w-3 h-3 ml-1" />
                                            {point.expectedPassengers}
                                        </Badge>
                                        {point.locationUrl && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    window.open(point.locationUrl, '_blank');
                                                }}
                                            >
                                                <Navigation className="w-4 h-4" />
                                            </Button>
                                        )}
                                        <ChevronDown className={`w-4 h-4 transition-transform ${expandedPoints.includes(point.id) ? 'rotate-180' : ''}`} />
                                    </div>
                                </div>
                            </CardHeader>

                            {expandedPoints.includes(point.id) && point.pilgrims && (
                                <CardContent className="p-3 pt-0 border-t">
                                    <div className="space-y-2">
                                        {point.pilgrims.map((pilgrim) => (
                                            <div
                                                key={pilgrim.id}
                                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                                            >
                                                <div className="flex items-center gap-3">
                                                    {getStatusIcon(pilgrim.boardingStatus || "")}
                                                    <div>
                                                        <p className="font-medium text-gray-900">{pilgrim.fullName}</p>
                                                        <p className="text-sm text-gray-500">{pilgrim.nationalId}</p>
                                                        <p className="text-sm text-gray-500 flex items-center gap-1">
                                                            <Phone className="w-3 h-3" />
                                                            {pilgrim.phone}
                                                        </p>
                                                    </div>
                                                </div>

                                                {!pilgrim.boardingStatus && (
                                                    <div className="flex gap-1">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="bg-green-50 text-green-600 hover:bg-green-100"
                                                            onClick={() => boardingMutation.mutate({ pilgrimId: pilgrim.id, status: "boarded" })}
                                                        >
                                                            <CheckCircle className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="bg-red-50 text-red-600 hover:bg-red-100"
                                                            onClick={() => boardingMutation.mutate({ pilgrimId: pilgrim.id, status: "absent" })}
                                                        >
                                                            <XCircle className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="bg-orange-50 text-orange-600 hover:bg-orange-100"
                                                            onClick={() => boardingMutation.mutate({ pilgrimId: pilgrim.id, status: "problem" })}
                                                        >
                                                            <AlertTriangle className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    ))}
                </div>
            </main>
        </div>
    );
}
