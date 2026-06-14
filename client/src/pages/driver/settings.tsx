import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
    Bus, Settings, AlertCircle, Globe, LogOut,
    ArrowRight, ArrowLeft, Check
} from "lucide-react";
import { changeLanguage, languageNames, isRTL } from "@/i18n";
import "@/i18n";

export default function DriverSettings() {
    const { t, i18n } = useTranslation();
    const [, setLocation] = useLocation();
    const [driver, setDriver] = useState<any>(null);

    useEffect(() => {
        const driverInfo = localStorage.getItem("driverInfo");
        if (driverInfo) {
            setDriver(JSON.parse(driverInfo));
        }
    }, []);

    const handleLanguageChange = async (lang: string) => {
        changeLanguage(lang);
        // Update preference on server
        const token = localStorage.getItem("driverToken");
        await fetch("/api/driver/language", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ language: lang })
        });

        // Update local storage
        if (driver) {
            const updatedDriver = { ...driver, languagePreference: lang };
            localStorage.setItem("driverInfo", JSON.stringify(updatedDriver));
            setDriver(updatedDriver);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("driverToken");
        localStorage.removeItem("driverInfo");
        setLocation("/driver/login");
    };

    const rtl = isRTL(i18n.language);

    const languages = [
        { code: "ar", name: "العربية", flag: "🇸🇦" },
        { code: "en", name: "English", flag: "🇺🇸" },
        { code: "ur", name: "اردو", flag: "🇵🇰" }
    ];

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
                            <h1 className="font-bold text-lg">{t("settings.title")}</h1>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-4 space-y-4">
                {/* Language Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Globe className="w-5 h-5" />
                            {t("settings.language")}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {languages.map((lang) => (
                            <button
                                key={lang.code}
                                onClick={() => handleLanguageChange(lang.code)}
                                className={`w-full flex items-center justify-between p-4 rounded-lg border transition-colors ${i18n.language === lang.code
                                        ? 'border-primary bg-primary/5'
                                        : 'border-gray-200 hover:bg-gray-50'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">{lang.flag}</span>
                                    <span className="font-medium">{lang.name}</span>
                                </div>
                                {i18n.language === lang.code && (
                                    <Check className="w-5 h-5 text-primary" />
                                )}
                            </button>
                        ))}
                    </CardContent>
                </Card>

                {/* Driver Info */}
                {driver && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">{driver.fullName}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-gray-500">{driver.phone}</p>
                        </CardContent>
                    </Card>
                )}

                {/* Logout Button */}
                <Button
                    variant="destructive"
                    className="w-full h-12"
                    onClick={handleLogout}
                >
                    <LogOut className="w-5 h-5 ml-2" />
                    {t("auth.logout")}
                </Button>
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
                            <AlertCircle className="w-5 h-5" />
                            <span className="text-xs">{t("alerts.title")}</span>
                        </Button>
                    </Link>
                    <Link href="/driver/settings">
                        <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
                            <Settings className="w-5 h-5 text-primary" />
                            <span className="text-xs">{t("settings.title")}</span>
                        </Button>
                    </Link>
                </div>
            </nav>
        </div>
    );
}
