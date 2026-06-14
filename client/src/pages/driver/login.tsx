import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bus, Globe, LogIn, AlertCircle } from "lucide-react";
import { changeLanguage, languageNames, isRTL } from "@/i18n";
import "@/i18n";

export default function DriverLogin() {
    const { t, i18n } = useTranslation();
    const [, setLocation] = useLocation();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    // Login mutation
    const loginMutation = useMutation({
        mutationFn: async (data: { username: string; password: string }) => {
            const response = await fetch("/api/driver/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || "Login failed");
            }
            return response.json();
        },
        onSuccess: (data) => {
            localStorage.setItem("driverToken", data.token);
            localStorage.setItem("driverInfo", JSON.stringify(data.driver));
            if (data.driver.languagePreference) {
                changeLanguage(data.driver.languagePreference);
            }
            setLocation("/driver/dashboard");
        },
        onError: (error: Error) => {
            setError(t("auth.loginError"));
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        loginMutation.mutate({ username, password });
    };

    const handleLanguageChange = (lang: string) => {
        changeLanguage(lang);
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4"
            style={{
                background: 'linear-gradient(135deg, #1e3a5f 0%, #0a1929 100%)',
                direction: isRTL(i18n.language) ? 'rtl' : 'ltr'
            }}
        >
            <Card className="w-full max-w-md shadow-2xl border-0">
                <CardHeader className="text-center space-y-4 pb-2">
                    {/* Logo */}
                    <div className="mx-auto w-20 h-20 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
                        <Bus className="w-10 h-10 text-white" />
                    </div>

                    <div>
                        <CardTitle className="text-2xl font-bold text-primary">
                            {t("auth.welcomeDriver")}
                        </CardTitle>
                        <CardDescription className="text-base mt-2">
                            {t("auth.login")}
                        </CardDescription>
                    </div>

                    {/* Language Selector */}
                    <div className="flex items-center justify-center gap-2">
                        <Globe className="w-4 h-4 text-muted-foreground" />
                        <Select value={i18n.language} onValueChange={handleLanguageChange}>
                            <SelectTrigger className="w-32">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(languageNames).map(([code, name]) => (
                                    <SelectItem key={code} value={code}>
                                        {name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>

                <CardContent className="pt-4">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Error Message */}
                        {error && (
                            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600">
                                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                <span className="text-sm">{error}</span>
                            </div>
                        )}

                        {/* Username */}
                        <div className="space-y-2">
                            <Label htmlFor="username" className="text-base">
                                {t("auth.username")}
                            </Label>
                            <Input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder={t("auth.username")}
                                className="h-12 text-base"
                                required
                            />
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-base">
                                {t("auth.password")}
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={t("auth.password")}
                                className="h-12 text-base"
                                required
                            />
                        </div>

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            className="w-full h-12 text-lg font-semibold"
                            disabled={loginMutation.isPending}
                        >
                            {loginMutation.isPending ? (
                                <span className="flex items-center gap-2">
                                    <span className="animate-spin">⏳</span>
                                    {t("common.loading")}
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    <LogIn className="w-5 h-5" />
                                    {t("auth.loginButton")}
                                </span>
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
