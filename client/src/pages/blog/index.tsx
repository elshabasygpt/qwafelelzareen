import Layout from "@/components/layout";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { BlogPost, BlogCategory } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, ArrowLeft, Search, Loader2 } from "lucide-react";
import { useState } from "react";
import { formatDate } from "@/lib/utils";

export default function BlogIndex() {
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    const { data: posts = [], isLoading: isLoadingPosts } = useQuery<BlogPost[]>({
        queryKey: ["/api/blog/posts", selectedCategory],
        queryFn: async () => {
            const url = selectedCategory
                ? `/api/blog/posts?categoryId=${selectedCategory}`
                : "/api/blog/posts";
            const res = await fetch(url);
            if (!res.ok) throw new Error("Failed to fetch posts");
            return res.json();
        }
    });

    const { data: categories = [] } = useQuery<BlogCategory[]>({
        queryKey: ["/api/blog/categories"],
        queryFn: async () => {
            const res = await fetch("/api/blog/categories");
            if (!res.ok) throw new Error("Failed to fetch categories");
            return res.json();
        }
    });

    const getCategoryName = (id: number | null) => {
        if (!id) return "عام";
        const category = categories.find((c) => c.id === id);
        return category ? category.name : "عام";
    };

    const filteredPosts = posts.filter(post =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (post.summary && post.summary.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <Layout>
            <div className="bg-muted/30 py-12 min-h-screen">
                <div className="container mx-auto px-4">
                    {/* Header */}
                    <div className="text-center mb-12">
                        <h1 className="text-4xl font-bold font-serif text-primary mb-4">المدونة</h1>
                        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                            اكتشف أحدث الأخبار والمقالات والنصائح حول العمرة والزيارة والسياحة في المملكة.
                        </p>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Sidebar / Filters (Mobile: Top, Desktop: Right) */}
                        <div className="w-full lg:w-1/4 space-y-6">
                            {/* Search */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">بحث</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="relative">
                                        <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="ابحث في المقالات..."
                                            className="pr-9"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Categories */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">التصنيفات</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-col gap-2">
                                        <Button
                                            variant={selectedCategory === null ? "default" : "ghost"}
                                            className="justify-start w-full"
                                            onClick={() => setSelectedCategory(null)}
                                        >
                                            الكل
                                        </Button>
                                        {categories.map((category) => (
                                            <Button
                                                key={category.id}
                                                variant={selectedCategory === category.id ? "default" : "ghost"}
                                                className="justify-start w-full"
                                                onClick={() => setSelectedCategory(category.id)}
                                            >
                                                {category.name}
                                            </Button>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content */}
                        <div className="w-full lg:w-3/4">
                            {isLoadingPosts ? (
                                <div className="flex justify-center py-12">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : filteredPosts.length === 0 ? (
                                <div className="text-center py-12 bg-white rounded-lg shadow-sm border">
                                    <h3 className="text-xl font-bold text-muted-foreground">لا توجد مقالات متاحة</h3>
                                    {selectedCategory && (
                                        <Button
                                            variant="link"
                                            onClick={() => setSelectedCategory(null)}
                                            className="mt-2"
                                        >
                                            عرض جميع المقالات
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div className="grid md:grid-cols-2 gap-6">
                                    {filteredPosts.map((post) => (
                                        <Card key={post.id} className="flex flex-col hover:shadow-lg transition-shadow overflow-hidden group border-none shadow-md">
                                            {post.coverImage && (
                                                <div className="h-48 overflow-hidden relative">
                                                    <img
                                                        src={post.coverImage}
                                                        alt={post.title}
                                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    />
                                                    <Badge className="absolute top-4 right-4 bg-white/90 text-primary hover:bg-white">
                                                        {getCategoryName(post.categoryId)}
                                                    </Badge>
                                                </div>
                                            )}
                                            <CardHeader>
                                                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" />
                                                        {formatDate(post.publishedAt || post.createdAt || "")}
                                                    </div>
                                                    {post.authorName && (
                                                        <div className="flex items-center gap-1">
                                                            <User className="h-3 w-3" />
                                                            {post.authorName}
                                                        </div>
                                                    )}
                                                </div>
                                                <CardTitle className="line-clamp-2 hover:text-primary transition-colors">
                                                    <Link href={`/blog/${post.slug}`} className="cursor-pointer">
                                                        {post.title}
                                                    </Link>
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="flex-1">
                                                <p className="text-muted-foreground line-clamp-3 text-sm">
                                                    {post.summary}
                                                </p>
                                            </CardContent>
                                            <CardFooter>
                                                <Link href={`/blog/${post.slug}`}>
                                                    <Button variant="link" className="px-0 text-primary gap-1">
                                                        اقرأ المزيد <ArrowLeft className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            </CardFooter>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
