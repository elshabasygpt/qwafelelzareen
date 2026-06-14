import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Users, CheckCircle, Clock, XCircle, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/utils/formatDate";

interface Pilgrim {
    id: number;
    fullName: string;
    nationalId: string;
    nationality?: string;
    phone: string;
    packageType: string;
    packagePrice: number;
    departureCity: string;
    travelDate: string;
    returnDate?: string;
    hotelName?: string;
    tripTitle?: string;
    roomType?: string;
    adultsCount?: number;
    childrenCount?: number;
    infantsCount?: number;
    discount?: number;
    notes?: string;
    status: string;
    statusReason?: string;
    createdAt: string;
}

interface DelegateInfo {
    id: number;
    fullName: string;
    branch: string;
}

async function fetchMyPilgrims(): Promise<Pilgrim[]> {
    const res = await fetch("/api/delegate/pilgrims", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب المعتمرين");
    return res.json();
}

async function fetchDelegateMe(): Promise<DelegateInfo> {
    const res = await fetch("/api/delegate/me", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب بيانات المندوب");
    return res.json();
}

export default function MyPilgrims() {
    const { data: pilgrims = [], isLoading } = useQuery({
        queryKey: ['delegate-pilgrims'],
        queryFn: fetchMyPilgrims,
    });

    const { data: delegate } = useQuery({
        queryKey: ['delegate-me'],
        queryFn: fetchDelegateMe,
    });

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'confirmed':
                return <Badge className="bg-green-100 text-green-800 gap-1"><CheckCircle className="h-3 w-3" /> مؤكد</Badge>;
            case 'pending':
                return <Badge className="bg-yellow-100 text-yellow-800 gap-1"><Clock className="h-3 w-3" /> معلق</Badge>;
            case 'cancelled':
                return <Badge className="bg-red-100 text-red-800 gap-1"><XCircle className="h-3 w-3" /> ملغي</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    const getPackageLabel = (type: string) => {
        switch (type) {
            case 'economy': return 'اقتصادي';
            case 'standard': return 'عادي';
            case 'vip': return 'VIP';
            default: return type;
        }
    };

    const getRoomTypeName = (type?: string) => {
        switch (type) {
            case "shared": return "غرفة مشتركة";
            case "private_single": return "غرفة خاصة (فردي)";
            case "private_double": return "غرفة خاصة (ثنائي)";
            case "private_triple": return "غرفة خاصة (ثلاثي)";
            default: return "غرفة مشتركة";
        }
    };

    const handlePrintInvoice = (pilgrim: Pilgrim) => {
        const invoiceNumber = `INV-${pilgrim.id.toString().padStart(6, '0')}`;
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            const invoiceHtml = `
                <!DOCTYPE html>
                <html dir="rtl" lang="ar">
                <head>
                    <meta charset="UTF-8">
                    <title>فاتورة رقم ${invoiceNumber} - ${pilgrim.fullName}</title>
                    <style>
                        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap');
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body { 
                            font-family: 'Cairo', sans-serif; 
                            padding: 20px; 
                            direction: rtl; 
                            background: #f8f9fa;
                        }
                        .invoice-container { 
                            max-width: 700px; 
                            margin: 0 auto; 
                            background: white;
                            border: 3px solid #1E3A8A; 
                            border-radius: 16px; 
                            overflow: hidden;
                            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                        }
                        .invoice-header {
                            background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%);
                            color: white;
                            padding: 24px;
                            text-align: center;
                        }
                        .company-name {
                            font-size: 24px;
                            font-weight: 700;
                            color: #D4AF37;
                        }
                        .invoice-title {
                            font-size: 16px;
                            margin-top: 8px;
                            opacity: 0.9;
                        }
                        .invoice-body { padding: 24px; }
                        .section { 
                            background: #F8FAFC; 
                            padding: 16px; 
                            border-radius: 12px; 
                            margin-bottom: 16px;
                            border: 1px solid #E2E8F0;
                        }
                        .section-title { 
                            color: #1E3A8A; 
                            font-weight: 700; 
                            font-size: 15px;
                            margin-bottom: 12px; 
                            border-bottom: 2px solid #D4AF37; 
                            padding-bottom: 8px;
                        }
                        .row { 
                            display: flex; 
                            justify-content: space-between; 
                            padding: 6px 0; 
                            font-size: 14px;
                            border-bottom: 1px dashed #E2E8F0;
                        }
                        .row:last-child { border-bottom: none; }
                        .row .label { color: #64748B; }
                        .row .value { font-weight: 600; color: #1E293B; }
                        .total-section { 
                            background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%);
                            color: white;
                            padding: 16px 24px;
                            display: flex; 
                            justify-content: space-between; 
                            align-items: center;
                        }
                        .total-label { font-weight: 600; font-size: 16px; }
                        .total-value { font-size: 24px; font-weight: 700; color: #D4AF37; }
                        .footer {
                            text-align: center;
                            padding: 16px;
                            color: #64748B;
                            font-size: 12px;
                            border-top: 1px solid #E2E8F0;
                        }
                        .status-badge {
                            display: inline-block;
                            padding: 4px 12px;
                            border-radius: 20px;
                            font-size: 12px;
                            font-weight: 600;
                        }
                        .status-confirmed { background: #DEF7EC; color: #03543F; }
                        .status-pending { background: #FEF3C7; color: #92400E; }
                        .status-cancelled { background: #FEE2E2; color: #991B1B; }
                        .discount { color: #22C55E; }
                        @media print {
                            body { padding: 0; background: white; }
                            .invoice-container { box-shadow: none; }
                        }
                    </style>
                </head>
                <body>
                    <div class="invoice-container">
                        <div class="invoice-header">
                            <div class="company-name">قوافل الزائرين</div>
                            <div class="invoice-title">فاتورة تسجيل معتمر</div>
                            <div style="margin-top: 12px; display: flex; justify-content: center; gap: 30px; font-size: 14px;">
                                <span>رقم الفاتورة: <strong style="color: #D4AF37;">${invoiceNumber}</strong></span>
                                ${delegate ? `<span>المندوب: <strong>${delegate.fullName}</strong></span>` : ''}
                            </div>
                        </div>
                        <div class="invoice-body">
                            <div class="section">
                                <div class="section-title">معلومات الرحلة</div>
                                ${pilgrim.tripTitle ? `<div class="row"><span class="label">الرحلة:</span><span class="value">${pilgrim.tripTitle}</span></div>` : ''}
                                <div class="row"><span class="label">تاريخ المغادرة:</span><span class="value">${pilgrim.travelDate || ''}</span></div>
                                ${pilgrim.returnDate ? `<div class="row"><span class="label">تاريخ العودة:</span><span class="value">${pilgrim.returnDate}</span></div>` : ''}
                                ${pilgrim.hotelName ? `<div class="row"><span class="label">الفندق:</span><span class="value">${pilgrim.hotelName}</span></div>` : ''}
                                <div class="row"><span class="label">مدينة الانطلاق:</span><span class="value">${pilgrim.departureCity || ''}</span></div>
                            </div>
                            <div class="section">
                                <div class="section-title">بيانات المعتمر</div>
                                <div class="row"><span class="label">الاسم:</span><span class="value">${pilgrim.fullName}</span></div>
                                <div class="row"><span class="label">رقم الهوية:</span><span class="value">${pilgrim.nationalId}</span></div>
                                ${pilgrim.nationality ? `<div class="row"><span class="label">الجنسية:</span><span class="value">${pilgrim.nationality}</span></div>` : ''}
                                <div class="row"><span class="label">رقم الجوال:</span><span class="value">${pilgrim.phone}</span></div>
                            </div>
                            <div class="section">
                                <div class="section-title">تفاصيل الحجز</div>
                                <div class="row"><span class="label">نوع الباقة:</span><span class="value">${getPackageLabel(pilgrim.packageType)}</span></div>
                                ${pilgrim.roomType ? `<div class="row"><span class="label">نوع الغرفة:</span><span class="value">${getRoomTypeName(pilgrim.roomType)}</span></div>` : ''}
                                ${pilgrim.adultsCount ? `<div class="row"><span class="label">عدد الكبار:</span><span class="value">${pilgrim.adultsCount}</span></div>` : ''}
                                ${pilgrim.childrenCount && pilgrim.childrenCount > 0 ? `<div class="row"><span class="label">عدد الأطفال:</span><span class="value">${pilgrim.childrenCount}</span></div>` : ''}
                                ${pilgrim.infantsCount && pilgrim.infantsCount > 0 ? `<div class="row"><span class="label">عدد الرضع:</span><span class="value">${pilgrim.infantsCount}</span></div>` : ''}
                                ${pilgrim.discount && pilgrim.discount > 0 ? `<div class="row"><span class="label">الخصم:</span><span class="value discount">-${pilgrim.discount} ر.س</span></div>` : ''}
                                <div class="row">
                                    <span class="label">الحالة:</span>
                                    <span class="status-badge status-${pilgrim.status}">${pilgrim.status === 'confirmed' ? 'مؤكد' : pilgrim.status === 'pending' ? 'معلق' : pilgrim.status === 'cancelled' ? 'ملغي' : pilgrim.status}</span>
                                </div>
                            </div>
                            ${pilgrim.notes ? `
                            <div class="section">
                                <div class="section-title">ملاحظات</div>
                                <p style="font-size: 14px; color: #475569;">${pilgrim.notes}</p>
                            </div>
                            ` : ''}
                        </div>
                        <div class="total-section">
                            <span class="total-label">الإجمالي النهائي</span>
                            <span class="total-value">${pilgrim.packagePrice.toFixed(2)} ر.س</span>
                        </div>
                        <div class="footer">
                            <p>تاريخ الطباعة: ${new Date().toLocaleDateString('ar-SA')}</p>
                            <p>قوافل الزائرين - رحلات عمرة مميزة</p>
                        </div>
                    </div>
                    <script>
                        window.onload = function() { window.print(); }
                    </script>
                </body>
                </html>
            `;
            printWindow.document.write(invoiceHtml);
            printWindow.document.close();
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold">معتمريني</h1>
                <span className="text-muted-foreground">({pilgrims.length})</span>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right">الاسم</TableHead>
                                <TableHead className="text-right">رقم الهوية</TableHead>
                                <TableHead className="text-right">الجوال</TableHead>
                                <TableHead className="text-right">الباقة</TableHead>
                                <TableHead className="text-right">السعر</TableHead>
                                <TableHead className="text-right">تاريخ السفر</TableHead>
                                <TableHead className="text-right">الحالة</TableHead>
                                <TableHead className="text-right">إجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pilgrims.map((pilgrim) => (
                                <TableRow key={pilgrim.id}>
                                    <TableCell className="font-medium">{pilgrim.fullName}</TableCell>
                                    <TableCell dir="ltr">{pilgrim.nationalId}</TableCell>
                                    <TableCell dir="ltr">{pilgrim.phone}</TableCell>
                                    <TableCell>{getPackageLabel(pilgrim.packageType)}</TableCell>
                                    <TableCell>{pilgrim.packagePrice.toFixed(2)} ر.س</TableCell>
                                    <TableCell>{formatDate(pilgrim.travelDate)}</TableCell>
                                    <TableCell>
                                        {getStatusBadge(pilgrim.status)}
                                        {pilgrim.statusReason && (
                                            <p className="text-xs text-muted-foreground mt-1">{pilgrim.statusReason}</p>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handlePrintInvoice(pilgrim)}
                                            title="طباعة الفاتورة"
                                        >
                                            <Printer className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {pilgrims.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                        لا يوجد معتمرين مسجلين حتى الآن
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

