
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Pencil, Plus, Loader2, User as UserIcon } from "lucide-react";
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

export default function UsersPage() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<any>(null);
    const [deleteUser, setDeleteUser] = useState<any>(null); // State for user to delete

    const [formData, setFormData] = useState({
        username: "",
        password: "",
        role: "user"
    });

    const { data: users = [], isLoading } = useQuery<any[]>({
        queryKey: ['users'],
        queryFn: api.users.getAll,
    });

    const createMutation = useMutation({
        mutationFn: api.users.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast({ title: "تم إنشاء المستخدم بنجاح" });
            setIsOpen(false);
            resetForm();
        },
        onError: (err: any) => toast({ title: "خطأ في إنشاء المستخدم", description: err.message, variant: "destructive" })
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => api.users.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast({ title: "تم تحديث المستخدم بنجاح" });
            setIsOpen(false);
            resetForm();
        },
        onError: (err: any) => toast({ title: "خطأ في تحديث المستخدم", description: err.message, variant: "destructive" })
    });

    const deleteMutation = useMutation({
        mutationFn: api.users.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast({ title: "تم حذف المستخدم بنجاح" });
            setDeleteUser(null);
        },
        onError: (err: any) => {
            toast({ title: "خطأ في حذف المستخدم", description: err.message || "حدث خطأ غير متوقع", variant: "destructive" });
        }
    });

    const resetForm = () => {
        setFormData({ username: "", password: "", role: "user" });
        setEditingUser(null);
    };

    const handleEdit = (user: any) => {
        setFormData({
            username: user.username,
            password: "", // Don't show password
            role: user.role
        });
        setEditingUser(user);
        setIsOpen(true);
    };

    const handleSubmit = () => {
        if (!formData.username) {
            toast({ title: "يرجى إدخال اسم المستخدم", variant: "destructive" });
            return;
        }

        if (editingUser) {
            updateMutation.mutate({ id: editingUser.id, data: formData });
        } else {
            if (!formData.password) {
                toast({ title: "يرجى إدخال كلمة المرور", variant: "destructive" });
                return;
            }
            createMutation.mutate(formData);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">إدارة المستخدمين</h1>
                <Dialog open={isOpen} onOpenChange={open => {
                    setIsOpen(open);
                    if (!open) resetForm();
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Plus className="h-4 w-4" /> مستخدم جديد</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingUser ? "تعديل المستخدم" : "إضافة مستخدم جديد"}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>اسم المستخدم</Label>
                                <Input value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>{editingUser ? "كلمة المرور (اتركها فارغة إذا لا تريد تغييرها)" : "كلمة المرور"}</Label>
                                <Input type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>الصلاحية / الدور</Label>
                                <Select value={formData.role} onValueChange={(val) => setFormData({ ...formData, role: val })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="admin">مدير (Admin)</SelectItem>
                                        <SelectItem value="editor">محرر (Editor)</SelectItem>
                                        <SelectItem value="user">مستخدم (User)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button onClick={handleSubmit} className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
                                {createMutation.isPending || updateMutation.isPending ? <Loader2 className="animate-spin" /> : "حفظ"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-right">المستخدم</TableHead>
                                <TableHead className="text-right">اسم المستخدم</TableHead>
                                <TableHead className="text-right">الدور (Role)</TableHead>
                                <TableHead className="text-right">الإجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading && <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="animate-spin mx-auto" /></TableCell></TableRow>}
                            {users.map((user: any) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <div className="bg-primary/10 p-2 rounded-full"><UserIcon className="h-4 w-4" /></div>
                                            <span className="text-xs text-muted-foreground">{user.id.substring(0, 8)}...</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-mono font-bold">{user.username}</TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${user.role === 'admin' ? 'bg-red-100 text-red-800' :
                                            user.role === 'editor' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100'
                                            }`}>
                                            {user.role === 'admin' ? 'مدير' : user.role === 'editor' ? 'محرر' : 'مستخدم'}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(user)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                onClick={() => setDeleteUser(user)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-md text-sm">
                ملاحظة: لا يمكنك حذف نفسك (الحساب الحالي).
            </div>

            <AlertDialog open={!!deleteUser} onOpenChange={(open) => !open && setDeleteUser(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>هل أنت متأكد تماماً؟</AlertDialogTitle>
                        <AlertDialogDescription>
                            سيتم حذف المستخدم {deleteUser?.username} نهائياً. لا يمكن التراجع عن هذا الإجراء.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={() => {
                                if (deleteUser) deleteMutation.mutate(deleteUser.id);
                            }}
                        >
                            حذف
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
