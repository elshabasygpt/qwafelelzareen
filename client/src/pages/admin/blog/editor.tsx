import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { BlogCategory, BlogPost, insertBlogPostSchema } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { compressImage } from "@/lib/image-compression";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowRight, Upload, X, Save, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { analyzeSeo, SeoAnalysisResult } from "@/lib/seo-analyzer";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Mock implementation of Accordion to fix import error if missing
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

// Define form schema with coercions for form inputs
const formSchema = insertBlogPostSchema.extend({
    // Override date fields to accept strings from input type="datetime-local"
    publishedAt: z.string().or(z.date()).transform(val => new Date(val).toISOString()),
    // Ensure categoryId is treated correctly
    categoryId: z.coerce.number().nullable().optional(),
});

export default function BlogPostEditor() {
    const [match, params] = useRoute("/admin/blog/editor/:id");
    const isEditing = Boolean(match);
    const postId = params?.id ? parseInt(params.id) : undefined;

    const [, setLocation] = useLocation();
    const { toast } = useToast();
    const [uploadingImage, setUploadingImage] = useState(false);
    const [seoScore, setSeoScore] = useState<SeoAnalysisResult | null>(null);

    const { data: categories = [] } = useQuery<BlogCategory[]>({
        queryKey: ["/api/blog/categories"],
    });

    const { data: post, isLoading: isLoadingPost } = useQuery<BlogPost>({
        queryKey: [`/api/blog/posts/${postId}`],
        enabled: !!postId,
    });

    // Use inferred type from formSchema
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            slug: "",
            content: "",
            summary: "",
            coverImage: "",
            categoryId: null,
            authorName: "",
            isPublished: false,
            publishedAt: new Date().toISOString(),
            pdfUrl: "",
            videoUrl: "",
            metaTitle: "",
            metaDescription: "",
            keywords: "",
        },
    });

    // Real-time SEO Analysis
    const content = form.watch("content");
    const title = form.watch("title"); // Use main title as SEO title fallback if metaTitle is empty
    const metaTitle = form.watch("metaTitle");
    const metaDescription = form.watch("metaDescription");
    const keywords = form.watch("keywords");

    useEffect(() => {
        // Debounce analysis slightly? For now run on every change is fine for small content
        const mainKeyword = keywords?.split(",")[0]?.trim() || "";
        const analysis = analyzeSeo(
            content || "",
            metaTitle || title || "",
            mainKeyword,
            metaDescription || ""
        );
        setSeoScore(analysis);
    }, [content, title, metaTitle, metaDescription, keywords]);

    useEffect(() => {
        if (post) {
            form.reset({
                title: post.title,
                slug: post.slug,
                content: post.content,
                summary: post.summary || "",
                coverImage: post.coverImage || "",
                categoryId: post.categoryId,
                authorName: post.authorName || "",
                isPublished: post.isPublished,
                publishedAt: post.publishedAt instanceof Date ? post.publishedAt.toISOString() : (post.publishedAt || new Date().toISOString()),
                pdfUrl: post.pdfUrl || "",
                videoUrl: post.videoUrl || "",
                metaTitle: post.metaTitle || "",
                metaDescription: post.metaDescription || "",
                keywords: post.keywords || "",
            });
        }
    }, [post, form]);

    const mutation = useMutation({
        mutationFn: async (data: z.infer<typeof formSchema>) => {
            // Ensure data matches what API expects
            const contentData = {
                ...data,
                // Ensure publishedAt is ISO string for API
                publishedAt: new Date(data.publishedAt).toISOString(),
                // Ensure categoryId is number or null
                categoryId: data.categoryId ?? null,
            };

            if (isEditing && postId) {
                const res = await apiRequest("PUT", `/api/admin/blog/posts/${postId}`, contentData);
                return res.json();
            } else {
                const res = await apiRequest("POST", "/api/admin/blog/posts", contentData);
                return res.json();
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
            toast({ title: isEditing ? "تم تحديث المقال بنجاح" : "تم إنشاء المقال بنجاح" });
            setLocation("/admin/blog/posts");
        },
        onError: (error: any) => {
            toast({
                title: "خطأ",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingImage(true);
        try {
            const compressedFile = await compressImage(file);
            const formData = new FormData();
            formData.append("image", compressedFile);

            const res = await fetch("/api/admin/upload", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) throw new Error("فشل رفع الصورة");

            const data = await res.json();
            form.setValue("coverImage", data.url);
        } catch (error) {
            toast({ title: "خطأ في رفع الصورة", variant: "destructive" });
        } finally {
            setUploadingImage(false);
        }
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        form.setValue("title", value);
        if (!isEditing) {
            const slug = value.toLowerCase().replace(/\s+/g, "-").replace(/[^\w\u0600-\u06FF\-]+/g, "");
            form.setValue("slug", slug);
        }
    };

    if (isEditing && isLoadingPost) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10 px-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={() => setLocation("/admin/blog/posts")}>
                        <ArrowRight className="h-4 w-4 ml-2" /> عودة
                    </Button>
                    <h1 className="text-2xl font-bold">{isEditing ? "تعديل المقال" : "مقال جديد"}</h1>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => form.handleSubmit((data) => mutation.mutate(data))()}>
                        <Save className="ml-2 h-4 w-4" /> حفظ مسودة
                    </Button>
                    <Button onClick={() => {
                        form.setValue("isPublished", true);
                        form.handleSubmit((data) => mutation.mutate(data))();
                    }}>
                        {mutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                        نشر المقال
                    </Button>
                </div>
            </div>

            <Form {...form}>
                <form className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Main Content Column */}
                    <div className="lg:col-span-3 space-y-6">
                        <Card>
                            <CardContent className="pt-6 space-y-4">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>عنوان المقال</FormLabel>
                                            <FormControl>
                                                <Input className="text-xl font-bold p-6" placeholder="أدخل عنواناً جذاباً..." {...field} onChange={(e) => {
                                                    field.onChange(e);
                                                    handleTitleChange(e);
                                                }} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="content"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <RichTextEditor
                                                    content={field.value}
                                                    onChange={field.onChange}
                                                    placeholder="ابدأ الكتابة هنا... استخدم العناوين والصور لتميز مقالك"
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* SEO Box */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Eye className="h-5 w-5 text-blue-500" />
                                    تحسين محركات البحث (SEO)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Tabs defaultValue="general">
                                    <TabsList>
                                        <TabsTrigger value="general">عام</TabsTrigger>
                                        <TabsTrigger value="advanced">متقدم</TabsTrigger>
                                        <TabsTrigger value="social">التواصل الاجتماعي</TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="general" className="space-y-4 pt-4">
                                        <FormField
                                            control={form.control}
                                            name="keywords"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>الكلمة المفتاحية الرئيسية</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} value={field.value || ""} placeholder="مثال: رحلات العمرة، فنادق مكة" />
                                                    </FormControl>
                                                    <FormDescription>الكلمة التي تريد أن يظهر المقال بها في نتائج البحث. افصل بين الكلمات بفاصلة.</FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="metaTitle"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>SEO Title (عنوان محركات البحث)</FormLabel>
                                                    <div className="relative">
                                                        <Input {...field} value={field.value || ""} placeholder={form.getValues("title")} />
                                                        <span className="absolute left-2 top-2 text-xs text-muted-foreground">{field.value?.length || 0}/60</span>
                                                    </div>
                                                    <FormDescription>يظهر باللون الأزرق في نتائج جوجل.</FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="metaDescription"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Meta Description (الوصف التعريفي)</FormLabel>
                                                    <div className="relative">
                                                        <Textarea {...field} value={field.value || ""} className="h-20" placeholder="وصف مختصر يظهر تحت العنوان في نتائج البحث..." />
                                                        <span className="absolute left-2 bottom-2 text-xs text-muted-foreground">{field.value?.length || 0}/160</span>
                                                    </div>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </TabsContent>

                                    <TabsContent value="advanced" className="pt-4">
                                        <FormField
                                            control={form.control}
                                            name="slug"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Slug (الرابط)</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} value={field.value || ""} dir="ltr" />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </TabsContent>
                                    <TabsContent value="social" className="pt-4">
                                        <div className="p-4 border rounded bg-muted/20 text-center text-muted-foreground">
                                            سيتم استخدام صورة الغلاف كصورة للمشاركة في وسائل التواصل الاجتماعي تلقائياً.
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar Column */}
                    <div className="space-y-6">
                        {/* Publish Status */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">النشر</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="isPublished"
                                    render={({ field }) => (
                                        <FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm bg-muted/20">
                                            <div className="space-y-0.5">
                                                <FormLabel>منشور</FormLabel>
                                            </div>
                                            <FormControl>
                                                <Switch
                                                    checked={Boolean(field.value)}
                                                    onCheckedChange={(checked) => field.onChange(checked)}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="publishedAt"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>تاريخ النشر</FormLabel>
                                            <FormControl>
                                                <Input type="datetime-local" {...field} value={field.value ? (typeof field.value === 'string' ? field.value.slice(0, 16) : new Date(field.value).toISOString().slice(0, 16)) : ""} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="flex justify-between pt-2">
                                    <span className="text-sm text-muted-foreground">الكاتب:</span>
                                    <span className="text-sm font-medium">{form.watch("authorName") || "مسؤول النظام"}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* SEO Analysis */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base flex items-center justify-between">
                                    تحليل SEO
                                    {seoScore && (
                                        <Badge variant={seoScore.score > 80 ? "default" : seoScore.score > 50 ? "secondary" : "destructive"}>
                                            {seoScore.score}/100
                                        </Badge>
                                    )}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {seoScore ? (
                                    <>
                                        <Progress value={seoScore.score} className="h-2" />
                                        <Accordion type="single" collapsible className="w-full" defaultValue="issues">
                                            <AccordionItem value="issues">
                                                <AccordionTrigger className="text-sm text-red-500 py-2">مشاكل للحل ({seoScore.issues.length})</AccordionTrigger>
                                                <AccordionContent>
                                                    <ul className="text-xs space-y-2 list-disc list-inside text-muted-foreground">
                                                        {seoScore.issues.map((issue, idx) => (
                                                            <li key={idx} className="text-red-600/80">{issue}</li>
                                                        ))}
                                                        {seoScore.issues.length === 0 && <li>ممتاز! لا توجد مشاكل.</li>}
                                                    </ul>
                                                </AccordionContent>
                                            </AccordionItem>
                                            <AccordionItem value="good">
                                                <AccordionTrigger className="text-sm text-green-600 py-2">نقاط جيدة ({seoScore.goodPoints.length})</AccordionTrigger>
                                                <AccordionContent>
                                                    <ul className="text-xs space-y-2 list-disc list-inside text-muted-foreground">
                                                        {seoScore.goodPoints.map((point, idx) => (
                                                            <li key={idx} className="text-green-600/80">{point}</li>
                                                        ))}
                                                    </ul>
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    </>
                                ) : (
                                    <div className="text-sm text-muted-foreground text-center py-4">
                                        أدخل كلمة مفتاحية ومحتوى لبدء التحليل
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Category & Author */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">الإعدادات</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="categoryId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>التصنيف</FormLabel>
                                            <Select
                                                onValueChange={(value) => field.onChange(parseInt(value))}
                                                value={field.value ? String(field.value) : undefined}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="اختر تصنيف" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {categories.map((category) => (
                                                        <SelectItem key={category.id} value={String(category.id)}>
                                                            {category.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="authorName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>اسم الكاتب</FormLabel>
                                            <FormControl>
                                                <Input {...field} value={field.value || ""} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* Featured Image */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">صورة الغلاف</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="coverImage"
                                    render={({ field }) => (
                                        <FormItem>
                                            <div className="flex flex-col gap-4">
                                                {field.value && (
                                                    <div className="relative w-full h-32 bg-muted rounded-md overflow-hidden">
                                                        <img src={field.value} alt="Cover" className="w-full h-full object-cover" />
                                                        <button
                                                            type="button"
                                                            onClick={() => field.onChange("")}
                                                            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                )}
                                                <div className="flex gap-2">
                                                    <Input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleImageUpload}
                                                        disabled={uploadingImage}
                                                        className="hidden"
                                                        id="cover-upload"
                                                    />
                                                    <label
                                                        htmlFor="cover-upload"
                                                        className="flex items-center justify-center gap-2 w-full px-4 py-2 border rounded-md cursor-pointer hover:bg-muted text-sm"
                                                    >
                                                        {uploadingImage ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                                        رفع صورة
                                                    </label>
                                                </div>
                                                <Input {...field} placeholder="أو رابط مباشر..." value={field.value || ""} dir="ltr" className="hidden" />
                                            </div>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* Extra Files */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">ملفات وميديا</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="videoUrl"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>فيديو يوتيوب</FormLabel>
                                            <FormControl>
                                                <Input {...field} value={field.value || ""} dir="ltr" placeholder="https://youtube.com/..." />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="pdfUrl"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>ملف PDF</FormLabel>
                                            <FormControl>
                                                <Input {...field} value={field.value || ""} dir="ltr" placeholder="/uploads/file.pdf" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </div>
                </form>
            </Form>
        </div>
    );
}

