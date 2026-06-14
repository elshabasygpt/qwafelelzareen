import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { Loader2, FileText, Users, CheckCircle, Clock, XCircle, Wallet, TrendingUp } from "lucide-react";
import { formatDate } from "@/utils/formatDate";

interface Stats {
    totalPilgrims: number;
    confirmedPilgrims: number;
    pendingPilgrims: number;
    cancelledPilgrims: number;
    totalCommission: number;
    totalPaid: number;
    balance: number;
}

interface Payment {
    id: number;
    amount: number;
    type: string;
    description?: string;
    createdAt: string;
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

async function fetchPayments(): Promise<Payment[]> {
    const res = await fetch("/api/delegate/payments", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب المدفوعات");
    return res.json();
}

export default function Reports() {
    const { data, isLoading } = useQuery({
        queryKey: ['delegate-me'],
        queryFn: fetchDelegateMe,
    });

    const { data: payments = [], isLoading: isLoadingPayments } = useQuery({
        queryKey: ['delegate-payments'],
        queryFn: fetchPayments,
    });

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    const stats = data?.stats;

    const getPaymentTypeLabel = (type: string) => {
        switch (type) {
            case 'payment': return 'تحويل';
            case 'commission': return 'عمولة';
            case 'deduction': return 'خصم';
            default: return type;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold">تقاريري</h1>
            </div>

            {/* إحصائيات المعتمرين */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        إحصائيات المعتمرين
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-blue-50 p-4 rounded-lg text-center">
                            <Users className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                            <p className="text-3xl font-bold text-blue-600">{stats?.totalPilgrims || 0}</p>
                            <p className="text-sm text-muted-foreground">إجمالي المعتمرين</p>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg text-center">
                            <CheckCircle className="h-8 w-8 mx-auto text-green-500 mb-2" />
                            <p className="text-3xl font-bold text-green-600">{stats?.confirmedPilgrims || 0}</p>
                            <p className="text-sm text-muted-foreground">مؤكد</p>
                        </div>
                        <div className="bg-yellow-50 p-4 rounded-lg text-center">
                            <Clock className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
                            <p className="text-3xl font-bold text-yellow-600">{stats?.pendingPilgrims || 0}</p>
                            <p className="text-sm text-muted-foreground">معلق</p>
                        </div>
                        <div className="bg-red-50 p-4 rounded-lg text-center">
                            <XCircle className="h-8 w-8 mx-auto text-red-500 mb-2" />
                            <p className="text-3xl font-bold text-red-600">{stats?.cancelledPilgrims || 0}</p>
                            <p className="text-sm text-muted-foreground">ملغي</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* الإحصائيات المالية */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Wallet className="h-5 w-5" />
                        الإحصائيات المالية
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="border p-4 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                                <TrendingUp className="h-5 w-5 text-blue-500" />
                                <span className="text-sm text-muted-foreground">إجمالي العمولة المستحقة</span>
                            </div>
                            <p className="text-2xl font-bold">{stats?.totalCommission?.toFixed(2) || 0} ر.س</p>
                            <p className="text-xs text-muted-foreground">بناءً على عدد المعتمرين المؤكدين</p>
                        </div>
                        <div className="border p-4 rounded-lg border-green-200 bg-green-50/50">
                            <div className="flex items-center gap-2 mb-2">
                                <CheckCircle className="h-5 w-5 text-green-500" />
                                <span className="text-sm text-muted-foreground">المبالغ المدفوعة</span>
                            </div>
                            <p className="text-2xl font-bold text-green-600">{stats?.totalPaid?.toFixed(2) || 0} ر.س</p>
                        </div>
                        <div className="border p-4 rounded-lg border-orange-200 bg-orange-50/50">
                            <div className="flex items-center gap-2 mb-2">
                                <Wallet className="h-5 w-5 text-orange-500" />
                                <span className="text-sm text-muted-foreground">الرصيد المتبقي</span>
                            </div>
                            <p className="text-2xl font-bold text-orange-600">{stats?.balance?.toFixed(2) || 0} ر.س</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* سجل المدفوعات */}
            <Card>
                <CardHeader>
                    <CardTitle>سجل المدفوعات</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {isLoadingPayments ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : payments.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            لا توجد عمليات مالية
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-right">التاريخ</TableHead>
                                    <TableHead className="text-right">النوع</TableHead>
                                    <TableHead className="text-right">المبلغ</TableHead>
                                    <TableHead className="text-right">الوصف</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payments.map((payment) => (
                                    <TableRow key={payment.id}>
                                        <TableCell>{formatDate(payment.createdAt)}</TableCell>
                                        <TableCell>{getPaymentTypeLabel(payment.type)}</TableCell>
                                        <TableCell className={payment.type === 'payment' ? 'text-green-600' : ''}>
                                            {payment.type === 'deduction' ? '-' : ''}{payment.amount.toFixed(2)} ر.س
                                        </TableCell>
                                        <TableCell>{payment.description || '-'}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
