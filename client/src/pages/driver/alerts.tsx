import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
    AlertCircle, Plus, Clock, CheckCircle, XCircle,
    Bus, Settings, ArrowRight, ArrowLeft
} from "lucide-react";
import { isRTL } from "@/i18n";
import "@/i18n";

interface Alert {
    id: number;
    alertType: string;
    description: string;
    status: string;
    rejectionReason?: string;
    createdAt: string;
}

export default function DriverAlerts() {
    const { t, i18n } = useTranslation();
    const [, setLocation] = useLocation();
    const queryClient = useQueryClient();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [alertType, setAlertType] = useState("");
    const [description, setDescription] = useState("");

    // Fetch alerts
    const { data: alerts, isLoading } = useQuery<Alert[]>({
        queryKey: ["driverAlerts"],
        queryFn: async () => {
            const token = localStorage.getItem("driverToken");
            const response = await fetch("/api/driver/alerts", {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!response.ok) throw new Error("Failed to fetch alerts");
            return response.json();
        }
    });

    // Send alert mutation
    const sendAlertMutation = useMutation({
        mutationFn: async (data: { alertType: string; description: string }) => {
            const token = localStorage.getItem("driverToken");
            const response = await fetch("/api/driver/alerts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error("Failed to send alert");
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["driverAlerts"] });
            setDialogOpen(false);
            setAlertType("");
            setDescription("");
        }
    });

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "pending":
                return <Badge className="bg-yellow-100 text-yellow-700"><Clock className="w-3 h-3 ml-1" />{t("alerts.pending")}</Badge>;
            case "resolved":
                return <Badge className="bg-green-100 text-green-700"><CheckCircle className="w-3 h-3 ml-1" />{t("alerts.resolved")}</Badge>;
            case "rejected":
                return <Badge className="bg-red-100 text-red-700"><XCircle className="w-3 h-3 ml-1" />{t("alerts.rejected")}</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const getAlertTypeLabel = (type: string) => {
        const types: Record<string, string> = {
            residency: t("alerts.residencyIssue"),
            absence: t("alerts.pilgrimAbsent"),
            bus_issue: t("alerts.busIssue"),
            delay: t("alerts.unexplainedDelay"),
            other: t("alerts.other")
        };
        return types[type] || type;
    };

    const rtl = isRTL(i18n.language);

    return (
        <div
            className="min-h-screen bg-gray-50 pb-20"
            style={{ direction: rtl ? 'rtl' : 'ltr' }}
        >
            {/* Header */}
            <header className="bg-primary text-white sticky top-0 z-50 shadow-lg">
                <div className="container mx-auto px-4 py-3">
                    <div className="flex items-center justify-between">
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
                                <h1 className="font-bold text-lg">{t("alerts.title")}</h1>
                            </div>
                        </div>

                        {/* New Alert Button */}
                        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="secondary" size="sm">
                                    <Plus className="w-4 h-4 ml-1" />
                                    {t("alerts.sendAlert")}
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>{t("alerts.sendAlert")}</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>{t("alerts.alertType")}</Label>
                                        <Select value={alertType} onValueChange={setAlertType}>
                                            <SelectTrigger>
                                                <SelectValue placeholder={t("alerts.alertType")} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="residency">{t("alerts.residencyIssue")}</SelectItem>
                                                <SelectItem value="absence">{t("alerts.pilgrimAbsent")}</SelectItem>
                                                <SelectItem value="bus_issue">{t("alerts.busIssue")}</SelectItem>
                                                <SelectItem value="delay">{t("alerts.unexplainedDelay")}</SelectItem>
                                                <SelectItem value="other">{t("alerts.other")}</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>{t("alerts.description")}</Label>
                                        <Textarea
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder={t("alerts.description")}
                                            rows={4}
                                        />
                                    </div>

                                    <Button
                                        onClick={() => sendAlertMutation.mutate({ alertType, description })}
                                        disabled={!alertType || !description || sendAlertMutation.isPending}
                                        className="w-full"
                                    >
                                        {sendAlertMutation.isPending ? t("common.loading") : t("common.submit")}
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-4">
                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
                    </div>
                ) : alerts && alerts.length > 0 ? (
                    <div className="space-y-3">
                        {alerts.map((alert) => (
                            <Card key={alert.id}>
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <AlertCircle className="w-5 h-5 text-orange-500" />
                                            <span className="font-semibold">{getAlertTypeLabel(alert.alertType)}</span>
                                        </div>
                                        {getStatusBadge(alert.status)}
                                    </div>
                                    <p className="text-gray-600 mb-2">{alert.description}</p>
                                    <p className="text-sm text-gray-400">{new Date(alert.createdAt).toLocaleString()}</p>
                                    {alert.status === "rejected" && alert.rejectionReason && (
                                        <div className="mt-2 p-2 bg-red-50 rounded text-sm text-red-600">
                                            <strong>{t("alerts.rejectionReason")}:</strong> {alert.rejectionReason}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card className="text-center py-12">
                        <CardContent>
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <AlertCircle className="w-8 h-8 text-gray-400" />
                            </div>
                            <p className="text-gray-500">{t("common.noData")}</p>
                        </CardContent>
                    </Card>
                )}
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg">
                <div className="flex justify-around py-2">
                    <Link href="/driver/dashboard">
                        <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
                            <Bus className="w-5 h-5" />
                            <span className="text-xs">{t("driver.myTrips")}</span>
                        </Button>
                    </Link>
                    <Link href="/driver/alerts">
                        <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
                            <AlertCircle className="w-5 h-5 text-primary" />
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
