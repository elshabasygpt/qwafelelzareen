import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserCheck } from "lucide-react";

export default function DelegateLogin() {
    const [, setLocation] = useLocation();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        username: "",
        password: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.username || !formData.password) {
            toast({ title: "يرجى إدخال اسم المستخدم وكلمة المرور", variant: "destructive" });
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(formData),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "فشل في تسجيل الدخول");
            }

            const data = await res.json();
            const user = data.user;

            // التحقق من أن المستخدم مندوب
            if (user.role !== 'delegate') {
                toast({
                    title: "غير مصرح",
                    description: "هذه الصفحة مخصصة للمناديب فقط",
                    variant: "destructive"
                });
                // تسجيل الخروج
                await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
                return;
            }

            toast({ title: "تم تسجيل الدخول بنجاح" });
            setLocation("/delegate/dashboard");

        } catch (error: any) {
            toast({ title: "خطأ", description: error.message, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-primary/5 p-4" dir="rtl">
            <Card className="w-full max-w-md shadow-2xl">
                <CardHeader className="text-center space-y-4 pb-8">
                    <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center">
                        <UserCheck className="h-8 w-8 text-white" />
                    </div>
                    <div>
                        <CardTitle className="text-2xl">لوحة المندوب</CardTitle>
                        <CardDescription className="text-base mt-2">
                            قوافل التوفيق لخدمات المعتمرين والزوار
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="username">اسم المستخدم</Label>
                            <Input
                                id="username"
                                type="text"
                                placeholder="أدخل اسم المستخدم"
                                value={formData.username}
                                onChange={e => setFormData({ ...formData, username: e.target.value })}
                                className="text-lg py-6"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">كلمة المرور</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="أدخل كلمة المرور"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                className="text-lg py-6"
                            />
                        </div>
                        <Button type="submit" className="w-full py-6 text-lg" disabled={isLoading}>
                            {isLoading ? <Loader2 className="animate-spin ml-2" /> : null}
                            تسجيل الدخول
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm text-muted-foreground">
                        <p>للحصول على حساب مندوب، تواصل مع الإدارة</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
