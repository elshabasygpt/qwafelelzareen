import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
    DialogFooter,
} from "@/components/ui/dialog";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
    Briefcase,
    Loader2,
    Eye,
    PlusCircle,
    Pencil,
    Trash2,
    ArrowUp,
    ArrowDown,
    Star,
    Shield,
    Zap,
    Heart,
    Users,
    Clock,
    CheckCircle,
    Award,
    Target,
    TrendingUp,
} from "lucide-react";

const iconOptions = [
    { value: "star", label: "نجمة", icon: Star },
    { value: "shield", label: "درع", icon: Shield },
    { value: "zap", label: "برق", icon: Zap },
    { value: "heart", label: "قلب", icon: Heart },
    { value: "users", label: "مستخدمين", icon: Users },
    { value: "clock", label: "ساعة", icon: Clock },
    { value: "check", label: "علامة", icon: CheckCircle },
    { value: "award", label: "جائزة", icon: Award },
    { value: "target", label: "هدف", icon: Target },
    { value: "trending", label: "تزايد", icon: TrendingUp },
    { value: "briefcase", label: "حقيبة", icon: Briefcase },
];

export default function AdminServices() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedService, setSelectedService] = useState<any>(null);
    const [editService, setEditService] = useState<any>(null);
    const [showAddDialog, setShowAddDialog] = useState(false);

    const { toast } = useToast();
    const queryClient = useQueryClient();

    const [serviceForm, setServiceForm] = useState({
        title: "",
        description: "",
        icon: "star",
        order: 0,
    });

    const { data: services, isLoading } = useQuery({
        queryKey: ['services'],
        queryFn: api.services.getAll,
    });

    const createServiceMutation = useMutation({
        mutationFn: api.services.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
            toast({ title: "تمت إضافة الخدمة بنجاح" });
            setShowAddDialog(false);
            resetForm();
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في إضافة الخدمة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updateServiceMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => api.services.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
            toast({ title: "تم تحديث الخدمة بنجاح" });
            setEditService(null);
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في تحديث الخدمة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deleteServiceMutation = useMutation({
        mutationFn: api.services.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
            toast({ title: "تم حذف الخدمة بنجاح" });
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في حذف الخدمة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const handleSubmit = () => {
        if (!serviceForm.title || !serviceForm.description) {
            toast({
                title: "بيانات ناقصة",
                description: "يرجى ملء جميع الحقول المطلوبة",
                variant: "destructive",
            });
            return;
        }

        createServiceMutation.mutate(serviceForm);
    };

    const handleUpdate = () => {
        if (!editService) return;
        updateServiceMutation.mutate({
            id: editService.id,
            data: editService,
        });
    };

    const moveService = (id: number, direction: 'up' | 'down') => {
        const sortedServices = [...(services || [])].sort((a, b) => a.order - b.order);
        const index = sortedServices.findIndex(s => s.id === id);

        if (direction === 'up' && index > 0) {
            const current = sortedServices[index];
            const previous = sortedServices[index - 1];
            updateServiceMutation.mutate({ id: current.id, data: { ...current, order: previous.order } });
            updateServiceMutation.mutate({ id: previous.id, data: { ...previous, order: current.order } });
        } else if (direction === 'down' && index < sortedServices.length - 1) {
            const current = sortedServices[index];
            const next = sortedServices[index + 1];
            updateServiceMutation.mutate({ id: current.id, data: { ...current, order: next.order } });
            updateServiceMutation.mutate({ id: next.id, data: { ...next, order: current.order } });
        }
    };

    const resetForm = () => {
        setServiceForm({
            title: "",
            description: "",
            icon: "star",
            order: (services?.length || 0) + 1,
        });
    };

    const getIcon = (iconName: string) => {
        const option = iconOptions.find(opt => opt.value === iconName);
        const IconComponent = option?.icon || Star;
        return <IconComponent className="h-5 w-5" />;
    };

    const filteredServices = services
        ?.filter((service: any) =>
            searchTerm === "" ||
            service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            service.description.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a: any, b: any) => a.order - b.order);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-serif text-primary">خدماتنا</h1>
                    <p className="text-muted-foreground mt-1">
                        إجمالي الخدمات: {services?.length || 0}
                    </p>
                </div>
                <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                    <PlusCircle className="h-4 w-4" />
                    إضافة خدمة
                </Button>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="max-w-md">
                        <Label>البحث</Label>
                        <Input
                            placeholder="ابحث في الخدمات..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Services Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Briefcase className="h-5 w-5" />
                        قائمة الخدمات
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredServices && filteredServices.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-16">الترتيب</TableHead>
                                    <TableHead className="w-16">الأيقونة</TableHead>
                                    <TableHead>العنوان</TableHead>
                                    <TableHead>الوصف</TableHead>
                                    <TableHead>الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredServices.map((service: any, index: number) => (
                                    <TableRow key={service.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => moveService(service.id, 'up')}
                                                    disabled={index === 0}
                                                >
                                                    <ArrowUp className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => moveService(service.id, 'down')}
                                                    disabled={index === filteredServices.length - 1}
                                                >
                                                    <ArrowDown className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-primary">{getIcon(service.icon)}</div>
                                        </TableCell>
                                        <TableCell className="font-medium">{service.title}</TableCell>
                                        <TableCell className="max-w-md truncate">{service.description}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setSelectedService(service)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setEditService(service)}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="outline" size="sm">
                                                            <Trash2 className="h-4 w-4 text-red-600" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                سيتم حذف "{service.title}" نهائياً ولا يمكن التراجع عن هذا الإجراء.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => deleteServiceMutation.mutate(service.id)}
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
                            <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">لا توجد خدمات</p>
                            <p className="text-sm">لم يتم إضافة أي خدمات بعد</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Dialog */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>إضافة خدمة جديدة</DialogTitle>
                    </DialogHeader>
                    <ServiceForm form={serviceForm} setForm={setServiceForm} getIcon={getIcon} />
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                            إلغاء
                        </Button>
                        <Button onClick={handleSubmit} disabled={createServiceMutation.isPending}>
                            {createServiceMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            حفظ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={!!editService} onOpenChange={() => setEditService(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>تعديل الخدمة</DialogTitle>
                    </DialogHeader>
                    {editService && (
                        <ServiceForm form={editService} setForm={setEditService} getIcon={getIcon} />
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditService(null)}>
                            إلغاء
                        </Button>
                        <Button onClick={handleUpdate} disabled={updateServiceMutation.isPending}>
                            {updateServiceMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                            تحديث
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Dialog */}
            <Dialog open={!!selectedService} onOpenChange={() => setSelectedService(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>تفاصيل الخدمة</DialogTitle>
                    </DialogHeader>
                    {selectedService && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                                    {getIcon(selectedService.icon)}
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">العنوان</Label>
                                    <p className="font-medium text-lg">{selectedService.title}</p>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-muted-foreground">الوصف</Label>
                                <p className="text-sm bg-muted p-3 rounded-md">{selectedService.description}</p>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

// Service Form Component
function ServiceForm({ form, setForm, getIcon }: any) {
    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label>العنوان *</Label>
                <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="مثال: خدمة عملاء متميزة"
                />
            </div>
            <div className="space-y-2">
                <Label>الوصف *</Label>
                <Textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="وصف الخدمة..."
                    rows={4}
                />
            </div>
            <div className="space-y-2">
                <Label>الأيقونة</Label>
                <Select value={form.icon} onValueChange={(value) => setForm({ ...form, icon: value })}>
                    <SelectTrigger>
                        <SelectValue>
                            <div className="flex items-center gap-2">
                                {getIcon(form.icon)}
                                <span>{iconOptions.find(opt => opt.value === form.icon)?.label}</span>
                            </div>
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {iconOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                <div className="flex items-center gap-2">
                                    <option.icon className="h-4 w-4" />
                                    <span>{option.label}</span>
                                </div>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
