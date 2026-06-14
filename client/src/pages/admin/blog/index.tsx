import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { BlogPost, BlogCategory } from "@shared/schema";
import { Link } from "wouter";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Pencil, Trash2, Loader2, Search, FileText, Globe, EyeOff, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function BlogPosts() {
    const { toast } = useToast();
    const [searchQuery, setSearchQuery] = useState("");

    const { data: posts = [], isLoading: isLoadingPosts } = useQuery<BlogPost[]>({
        queryKey: ["/api/admin/blog/posts"],
    });

    const { data: categories = [] } = useQuery<BlogCategory[]>({
        queryKey: ["/api/blog/categories"],
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            await apiRequest("DELETE", `/api/admin/blog/posts/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
            toast({ title: "تم حذف المقال بنجاح" });
        },
        onError: (error: any) => {
            toast({
                title: "خطأ في حذف المقال",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const togglePublishMutation = useMutation({
        mutationFn: async ({ id, isPublished }: { id: number; isPublished: boolean }) => {
            await apiRequest("PUT", `/api/admin/blog/posts/${id}`, { isPublished: isPublished ? 1 : 0 });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
            toast({ title: "تم تحديث حالة النشر" });
        },
        onError: (error: any) => {
            toast({
                title: "خطأ في تحديث الحالة",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const getCategoryName = (id: number | null) => {
        if (!id) return "بدون تصنيف";
        const category = categories.find((c) => c.id === id);
        return category ? category.name : "غير معروف";
    };

    const filteredPosts = posts.filter((post) =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">إدارة المقالات</h1>
                <Link href="/admin/blog/editor">
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" /> مقال جديد
                    </Button>
                </Link>
            </div>

            <div className="flex items-center gap-2 max-w-sm">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="بحث في المقالات..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="text-right">العنوان</TableHead>
                            <TableHead className="text-right">التصنيف</TableHead>
                            <TableHead className="text-center">الحالة</TableHead>
                            <TableHead className="text-center">تاريخ النشر</TableHead>
                            <TableHead className="text-center">المشاهدات</TableHead>
                            <TableHead className="text-center">الإجراءات</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoadingPosts ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                </TableCell>
                            </TableRow>
                        ) : filteredPosts.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                    لا توجد مقالات
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredPosts.map((post) => (
                                <TableRow key={post.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            {post.coverImage && (
                                                <img
                                                    src={post.coverImage}
                                                    alt={post.title}
                                                    className="w-10 h-10 object-cover rounded-md"
                                                />
                                            )}
                                            <span className="truncate max-w-[200px]" title={post.title}>{post.title}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {getCategoryName(post.categoryId)}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${post.isPublished
                                                        ? "bg-green-100 text-green-800"
                                                        : "bg-yellow-100 text-yellow-800"
                                                    }`}
                                            >
                                                {post.isPublished ? "منشور" : "مسودة"}
                                            </span>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6"
                                                title={post.isPublished ? "إلغاء النشر" : "نشر"}
                                                onClick={() => togglePublishMutation.mutate({ id: post.id, isPublished: !post.isPublished })}
                                            >
                                                {post.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center text-sm text-muted-foreground" dir="ltr">
                                        {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : "-"}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        {post.views || 0}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center justify-center gap-2">
                                            <Link href={`/admin/blog/editor/${post.id}`}>
                                                <Button variant="ghost" size="icon" title="تعديل">
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" title="حذف">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            سيتم حذف هذا المقال نهائياً. لا يمكن التراجع عن هذا الإجراء.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                                        <AlertDialogAction
                                                            className="bg-red-500 hover:bg-red-600"
                                                            onClick={() => deleteMutation.mutate(post.id)}
                                                        >
                                                            حذف
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
