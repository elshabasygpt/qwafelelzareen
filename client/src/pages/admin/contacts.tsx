import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { MessageSquare, Loader2, Eye, Mail, MailOpen, Trash2, Download } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminContacts() {
    const [readFilter, setReadFilter] = useState<string>("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedContact, setSelectedContact] = useState<any>(null);
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: contacts, isLoading } = useQuery({
        queryKey: ['admin-contacts'],
        queryFn: api.contacts.getAll,
    });

    const updateReadStatusMutation = useMutation({
        mutationFn: ({ id, isRead }: { id: number; isRead: boolean }) =>
            api.contacts.updateReadStatus(id, isRead),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
            queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
            toast({ title: isRead => isRead ? "تم تمييز الرسالة كمقروءة" : "تم تمييز الرسالة كغير مقروءة" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في تحديث الحالة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deleteContactMutation = useMutation({
        mutationFn: api.contacts.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
            queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
            toast({ title: "تم حذف الرسالة بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في حذف الرسالة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const handleViewContact = (contact: any) => {
        setSelectedContact(contact);
        if (!contact.isRead) {
            updateReadStatusMutation.mutate({ id: contact.id, isRead: true });
        }
    };

    const filteredContacts = contacts?.filter((contact: any) => {
        const matchesRead =
            readFilter === "all" ||
            (readFilter === "read" && contact.isRead) ||
            (readFilter === "unread" && !contact.isRead);
        const matchesSearch =
            searchTerm === "" ||
            contact.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            contact.subject.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesRead && matchesSearch;
    });

    const exportToCSV = () => {
        if (!filteredContacts || filteredContacts.length === 0) {
            toast({ title: "لا توجد بيانات للتصدير", variant: "destructive" });
            return;
        }

        const headers = ["#", "الاسم", "البريد", "الهاتف", "الموضوع", "الحالة", "التاريخ"];

        const rows = filteredContacts.map((c: any) => [
            c.id,
            c.fullName,
            c.email,
            c.phone,
            c.subject,
            c.isRead ? "مقروء" : "غير مقروء",
            formatDate(c.createdAt),
        ]);

        const csvContent = [
            headers.join(","),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(",")),
        ].join("\n");

        const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `messages_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    const unreadCount = contacts?.filter((c: any) => !c.isRead).length || 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-serif text-primary">الرسائل والاستفسارات</h1>
                    <p className="text-muted-foreground mt-1">
                        إجمالي الرسائل: {contacts?.length || 0} • غير مقروءة: {unreadCount}
                    </p>
                </div>
                <Button onClick={exportToCSV} className="gap-2">
                    <Download className="h-4 w-4" />
                    تصدير CSV
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <Label>البحث</Label>
                            <Input
                                placeholder="ابحث بالاسم، البريد، أو الموضوع..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>حالة القراءة</Label>
                            <Select value={readFilter} onValueChange={setReadFilter}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="unread">غير مقروءة</SelectItem>
                                    <SelectItem value="read">مقروءة</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-end">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setSearchTerm("");
                                    setReadFilter("all");
                                }}
                                className="w-full"
                            >
                                إعادة تعيين
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Contacts Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MessageSquare className="h-5 w-5" />
                        قائمة الرسائل
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredContacts && filteredContacts.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>#</TableHead>
                                    <TableHead>الاسم</TableHead>
                                    <TableHead>البريد</TableHead>
                                    <TableHead>الهاتف</TableHead>
                                    <TableHead>الموضوع</TableHead>
                                    <TableHead>الحالة</TableHead>
                                    <TableHead>التاريخ</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredContacts.map((contact: any) => (
                                    <TableRow
                                        key={contact.id}
                                        className={!contact.isRead ? "bg-orange-50/50" : ""}
                                    >
                                        <TableCell className="font-medium">#{contact.id}</TableCell>
                                        <TableCell className="font-medium">{contact.fullName}</TableCell>
                                        <TableCell className="ltr text-left">{contact.email}</TableCell>
                                        <TableCell className="ltr text-left">{contact.phone}</TableCell>
                                        <TableCell className="max-w-xs truncate">{contact.subject}</TableCell>
                                        <TableCell>
                                            {contact.isRead ? (
                                                <Badge className="bg-gray-100 text-gray-800">مقروءة</Badge>
                                            ) : (
                                                <Badge className="bg-orange-100 text-orange-800">جديدة</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>{formatDate(contact.createdAt)}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="gap-1"
                                                    onClick={() => handleViewContact(contact)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                    عرض
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        updateReadStatusMutation.mutate({
                                                            id: contact.id,
                                                            isRead: !contact.isRead,
                                                        })
                                                    }
                                                >
                                                    {contact.isRead ? (
                                                        <Mail className="h-4 w-4" />
                                                    ) : (
                                                        <MailOpen className="h-4 w-4" />
                                                    )}
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <Trash2 className="h-4 w-4 text-red-600" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                سيتم حذف هذه الرسالة نهائياً ولا يمكن التراجع عن هذا الإجراء.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => deleteContactMutation.mutate(contact.id)}
                                                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                            >
                                                                حذف
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-12 text-muted-foreground">
                            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">لا توجد رسائل</p>
                            <p className="text-sm">لم يتم استلام أي رسائل بعد</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Contact Details Dialog */}
            <Dialog open={!!selectedContact} onOpenChange={() => setSelectedContact(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>تفاصيل الرسالة #{selectedContact?.id}</DialogTitle>
                    </DialogHeader>
                    {selectedContact && (
                        <div className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">الاسم</Label>
                                    <p className="font-medium">{selectedContact.fullName}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">البريد الإلكتروني</Label>
                                    <p className="font-medium ltr text-left">
                                        <a href={`mailto:${selectedContact.email}`} className="text-primary hover:underline">
                                            {selectedContact.email}
                                        </a>
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">رقم الهاتف</Label>
                                    <p className="font-medium ltr text-left">
                                        <a href={`tel:${selectedContact.phone}`} className="text-primary hover:underline">
                                            {selectedContact.phone}
                                        </a>
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">التاريخ</Label>
                                    <p className="font-medium">{formatDate(selectedContact.createdAt)}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-muted-foreground">الموضوع</Label>
                                <p className="font-medium bg-muted p-3 rounded-md">{selectedContact.subject}</p>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-muted-foreground">الرسالة</Label>
                                <div className="bg-muted p-4 rounded-md whitespace-pre-wrap">
                                    {selectedContact.message}
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    variant={selectedContact.isRead ? "outline" : "default"}
                                    className="flex-1"
                                    onClick={() =>
                                        updateReadStatusMutation.mutate({
                                            id: selectedContact.id,
                                            isRead: !selectedContact.isRead,
                                        })
                                    }
                                >
                                    {selectedContact.isRead ? "تمييز كغير مقروءة" : "تمييز كمقروءة"}
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive">
                                            <Trash2 className="h-4 w-4 ml-2" />
                                            حذف الرسالة
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                سيتم حذف هذه الرسالة نهائياً ولا يمكن التراجع عن هذا الإجراء.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                            <AlertDialogAction
                                                onClick={() => {
                                                    deleteContactMutation.mutate(selectedContact.id);
                                                    setSelectedContact(null);
                                                }}
                                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                            >
                                                حذف
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
