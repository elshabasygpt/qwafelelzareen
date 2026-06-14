import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, History, Search, Filter } from "lucide-react";
import { useState } from "react";
import { formatDate } from "@/utils/formatDate";

interface AuditLog {
    id: number;
    entityType: string;
    entityId: number;
    action: string;
    oldValue: string | null;
    newValue: string | null;
    reason: string | null;
    userId: string | null;
    createdAt: string | null;
}

async function fetchAuditLogs(): Promise<AuditLog[]> {
    const res = await fetch("/api/bus-audit-logs", { credentials: "include" });
    if (!res.ok) throw new Error("فشل في جلب السجلات");
    return res.json();
}

export default function BusAuditLogs() {
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [filterAction, setFilterAction] = useState("all");

    const { data: logs = [], isLoading } = useQuery({
        queryKey: ["bus-audit-logs"],
        queryFn: fetchAuditLogs,
    });

    const getEntityTypeName = (type: string) => {
        switch (type) {
            case "company": return "شركة";
            case "bus": return "باص";
            case "driver": return "سائق";
            case "trip": return "رحلة";
            case "rental": return "عقد تأجير";
            case "assignment": return "تعيين سائق";
            default: return type;
        }
    };

    const getActionName = (action: string) => {
        switch (action) {
            case "create": return "إنشاء";
            case "update": return "تحديث";
            case "delete": return "حذف";
            case "status_change": return "تغيير حالة";
            case "driver_change": return "تغيير سائق";
            default: return action;
        }
    };

    const getActionBadge = (action: string) => {
        switch (action) {
            case "create":
                return <Badge className="bg-green-100 text-green-800">إنشاء</Badge>;
            case "update":
                return <Badge className="bg-blue-100 text-blue-800">تحديث</Badge>;
            case "delete":
                return <Badge className="bg-red-100 text-red-800">حذف</Badge>;
            case "status_change":
                return <Badge className="bg-yellow-100 text-yellow-800">تغيير حالة</Badge>;
            case "driver_change":
                return <Badge className="bg-purple-100 text-purple-800">تغيير سائق</Badge>;
            default:
                return <Badge>{action}</Badge>;
        }
    };

    const getEntityTypeBadge = (type: string) => {
        switch (type) {
            case "company":
                return <Badge variant="outline">شركة</Badge>;
            case "bus":
                return <Badge variant="outline">باص</Badge>;
            case "driver":
                return <Badge variant="outline">سائق</Badge>;
            case "trip":
                return <Badge variant="outline">رحلة</Badge>;
            case "rental":
                return <Badge variant="outline">عقد</Badge>;
            default:
                return <Badge variant="outline">{type}</Badge>;
        }
    };

    const parseValue = (value: string | null) => {
        if (!value) return null;
        try {
            return JSON.parse(value);
        } catch {
            return value;
        }
    };

    const getChangeSummary = (log: AuditLog) => {
        if (log.action === "create") {
            const newVal = parseValue(log.newValue);
            if (newVal) {
                if (newVal.name) return `${newVal.name}`;
                if (newVal.fullName) return `${newVal.fullName}`;
                if (newVal.busNumber) return `${newVal.busNumber}`;
                if (newVal.fromLocation) return `${newVal.fromLocation} → ${newVal.toLocation}`;
            }
            return "عنصر جديد";
        }
        if (log.action === "delete") {
            const oldVal = parseValue(log.oldValue);
            if (oldVal) {
                if (oldVal.name) return `${oldVal.name}`;
                if (oldVal.fullName) return `${oldVal.fullName}`;
                if (oldVal.busNumber) return `${oldVal.busNumber}`;
            }
            return "تم الحذف";
        }
        if (log.action === "update") {
            return "تحديث البيانات";
        }
        return log.reason || "-";
    };

    const filteredLogs = logs.filter(log => {
        const matchesSearch = searchTerm === "" ||
            getChangeSummary(log).toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.entityId.toString().includes(searchTerm);

        const matchesType = filterType === "all" || log.entityType === filterType;
        const matchesAction = filterAction === "all" || log.action === filterAction;

        return matchesSearch && matchesType && matchesAction;
    });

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
                <History className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold">سجل التدقيق</h1>
                <Badge variant="secondary">{logs.length} سجل</Badge>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-wrap gap-4">
                        <div className="flex-1 min-w-[200px]">
                            <div className="relative">
                                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="بحث..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pr-10"
                                />
                            </div>
                        </div>
                        <div className="w-[180px]">
                            <Select value={filterType} onValueChange={setFilterType}>
                                <SelectTrigger>
                                    <Filter className="h-4 w-4 ml-2" />
                                    <SelectValue placeholder="نوع العنصر" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">جميع الأنواع</SelectItem>
                                    <SelectItem value="company">شركات</SelectItem>
                                    <SelectItem value="bus">باصات</SelectItem>
                                    <SelectItem value="driver">سائقين</SelectItem>
                                    <SelectItem value="trip">رحلات</SelectItem>
                                    <SelectItem value="rental">عقود</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="w-[180px]">
                            <Select value={filterAction} onValueChange={setFilterAction}>
                                <SelectTrigger>
                                    <SelectValue placeholder="نوع الإجراء" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">جميع الإجراءات</SelectItem>
                                    <SelectItem value="create">إنشاء</SelectItem>
                                    <SelectItem value="update">تحديث</SelectItem>
                                    <SelectItem value="delete">حذف</SelectItem>
                                    <SelectItem value="status_change">تغيير حالة</SelectItem>
                                    <SelectItem value="driver_change">تغيير سائق</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right w-[50px]">#</TableHead>
                                <TableHead className="text-right">التاريخ</TableHead>
                                <TableHead className="text-right">نوع العنصر</TableHead>
                                <TableHead className="text-right">الإجراء</TableHead>
                                <TableHead className="text-right">التفاصيل</TableHead>
                                <TableHead className="text-right">السبب</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredLogs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell className="text-muted-foreground">{log.id}</TableCell>
                                    <TableCell>
                                        {log.createdAt ? (
                                            <div>
                                                <div>{formatDate(log.createdAt)}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {new Date(log.createdAt).toLocaleTimeString('ar-SA')}
                                                </div>
                                            </div>
                                        ) : "-"}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {getEntityTypeBadge(log.entityType)}
                                            <span className="text-muted-foreground">#{log.entityId}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{getActionBadge(log.action)}</TableCell>
                                    <TableCell className="max-w-[200px] truncate">{getChangeSummary(log)}</TableCell>
                                    <TableCell className="text-muted-foreground">{log.reason || "-"}</TableCell>
                                </TableRow>
                            ))}
                            {filteredLogs.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                        لا توجد سجلات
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
