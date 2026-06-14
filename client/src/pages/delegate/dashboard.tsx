import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Users, CheckCircle, Clock, Wallet } from "lucide-react";

interface Stats {
    totalPilgrims: number;
    confirmedPilgrims: number;
    pendingPilgrims: number;
    cancelledPilgrims: number;
    totalCommission: number;
    totalPaid: number;
    balance: number;
}

interface DelegateInfo {
    id: number;
    fullName: string;
    branch: string;
    status: string;
    stats: Stats;
}

async function fetchDelegateMe(): Promise<DelegateInfo> {
    const res = await fetch("/api/delegate/me", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب البيانات");
    return res.json();
}

export default function DelegateDashboard() {
    const { data, isLoading } = useQuery({
        queryKey: ['delegate-me'],
        queryFn: fetchDelegateMe,
    });

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    const stats = data?.stats;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">مرحباً، {data?.fullName}</h1>
                <p className="text-muted-foreground">فرع: {data?.branch}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">إجمالي المعتمرين</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.totalPilgrims || 0}</div>
                    </CardContent>
                </Card>

                <Card className="border-green-200">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">مؤكد</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{stats?.confirmedPilgrims || 0}</div>
                    </CardContent>
                </Card>

                <Card className="border-yellow-200">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">معلق</CardTitle>
                        <Clock className="h-4 w-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-600">{stats?.pendingPilgrims || 0}</div>
                    </CardContent>
                </Card>

                <Card className="border-orange-200">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">الرصيد المستحق</CardTitle>
                        <Wallet className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{stats?.balance?.toFixed(2) || 0} ر.س</div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle>إجمالي العمولة المستحقة</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{stats?.totalCommission?.toFixed(2) || 0} ر.س</p>
                        <p className="text-sm text-muted-foreground">بناءً على المعتمرين المؤكدين فقط</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>المبالغ المدفوعة</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-green-600">{stats?.totalPaid?.toFixed(2) || 0} ر.س</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>المتبقي</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-orange-600">{stats?.balance?.toFixed(2) || 0} ر.س</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
