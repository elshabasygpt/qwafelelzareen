import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
    Loader2,
    PlusCircle,
    Pencil,
    Trash2,
    MapPin,
    Search,
} from "lucide-react";

type DepartureCity = {
    id: number;
    name: string;
    createdAt: string;
};

export default function AdminDepartureCities() {
    const [searchTerm, setSearchTerm] = useState("");
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [editCity, setEditCity] = useState<DepartureCity | null>(null);
    const [deleteCity, setDeleteCity] = useState<DepartureCity | null>(null);
    const [cityName, setCityName] = useState("");

    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: cities, isLoading } = useQuery({
        queryKey: ['departure-cities'],
        queryFn: api.departureCities.getAll,
    });

    const createMutation = useMutation({
        mutationFn: api.departureCities.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['departure-cities'] });
            toast({ title: "تمت إضافة المدينة بنجاح" });
            setShowAddDialog(false);
            setCityName("");
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في إضافة المدينة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, name }: { id: number; name: string }) =>
            api.departureCities.update(id, { name }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['departure-cities'] });
            toast({ title: "تم تحديث المدينة بنجاح" });
            setEditCity(null);
            setCityName("");
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في تحديث المدينة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: api.departureCities.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['departure-cities'] });
            toast({ title: "تم حذف المدينة بنجاح" });
            setDeleteCity(null);
        },
        onError: (error: Error) => {
            toast({
                title: "خطأ في حذف المدينة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const filteredCities = cities?.filter((city: DepartureCity) =>
        city.name.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const handleAdd = () => {
        if (!cityName.trim()) {
            toast({ title: "يرجى إدخال اسم المدينة", variant: "destructive" });
            return;
        }
        createMutation.mutate({ name: cityName.trim() });
    };

    const handleUpdate = () => {
        if (!editCity || !cityName.trim()) {
            toast({ title: "يرجى إدخال اسم المدينة", variant: "destructive" });
            return;
        }
        updateMutation.mutate({ id: editCity.id, name: cityName.trim() });
    };

    const handleDelete = () => {
        if (deleteCity) {
            deleteMutation.mutate(deleteCity.id);
        }
    };

    const openEditDialog = (city: DepartureCity) => {
        setEditCity(city);
        setCityName(city.name);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <MapPin className="h-6 w-6 text-primary" />
                        إدارة مدن المغادرة
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        إضافة وتعديل وحذف مدن المغادرة المتاحة للرحلات
                    </p>
                </div>
                <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                    <PlusCircle className="h-4 w-4" />
                    إضافة مدينة
                </Button>
            </div>

            {/* Search & Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="md:col-span-2">
                    <CardContent className="pt-6">
                        <div className="relative">
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="البحث عن مدينة..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pr-10"
                            />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">إجمالي المدن</span>
                            <Badge variant="secondary" className="text-lg px-3 py-1">
                                {cities?.length || 0}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Cities Table */}
            <Card>
                <CardHeader>
                    <CardTitle>قائمة مدن المغادرة</CardTitle>
                    <CardDescription>
                        جميع المدن المتاحة كنقاط انطلاق للرحلات
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-10">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : filteredCities.length === 0 ? (
                        <div className="text-center py-10">
                            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">
                                {searchTerm ? "لا توجد نتائج للبحث" : "لا توجد مدن حالياً"}
                            </p>
                            {!searchTerm && (
                                <Button
                                    variant="link"
                                    onClick={() => setShowAddDialog(true)}
                                    className="mt-2"
                                >
                                    إضافة أول مدينة
                                </Button>
                            )}
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-16">#</TableHead>
                                    <TableHead>اسم المدينة</TableHead>
                                    <TableHead className="w-32 text-left">الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredCities.map((city: DepartureCity, index: number) => (
                                    <TableRow key={city.id}>
                                        <TableCell className="font-medium">{index + 1}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <MapPin className="h-4 w-4 text-primary" />
                                                <span className="font-medium">{city.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => openEditDialog(city)}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-destructive hover:text-destructive"
                                                    onClick={() => setDeleteCity(city)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Add Dialog */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>إضافة مدينة جديدة</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="cityName">اسم المدينة</Label>
                            <Input
                                id="cityName"
                                placeholder="مثال: أبها، خميس مشيط، جازان"
                                value={cityName}
                                onChange={(e) => setCityName(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => {
                            setShowAddDialog(false);
                            setCityName("");
                        }}>
                            إلغاء
                        </Button>
                        <Button
                            onClick={handleAdd}
                            disabled={createMutation.isPending}
                        >
                            {createMutation.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin ml-2" />
                            ) : null}
                            إضافة
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={!!editCity} onOpenChange={(open) => !open && setEditCity(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>تعديل المدينة</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="editCityName">اسم المدينة</Label>
                            <Input
                                id="editCityName"
                                value={cityName}
                                onChange={(e) => setCityName(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => {
                            setEditCity(null);
                            setCityName("");
                        }}>
                            إلغاء
                        </Button>
                        <Button
                            onClick={handleUpdate}
                            disabled={updateMutation.isPending}
                        >
                            {updateMutation.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin ml-2" />
                            ) : null}
                            حفظ التغييرات
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={!!deleteCity} onOpenChange={(open) => !open && setDeleteCity(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
                        <AlertDialogDescription>
                            هل أنت متأكد من حذف مدينة "{deleteCity?.name}"؟
                            <br />
                            لا يمكن التراجع عن هذا الإجراء.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {deleteMutation.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin ml-2" />
                            ) : null}
                            حذف
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
