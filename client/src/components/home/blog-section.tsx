import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, User, ArrowRight } from "lucide-react";
import { BlogPost } from "@shared/schema";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export function BlogSection() {
    const { data: posts = [] } = useQuery<BlogPost[]>({
        queryKey: ["/api/blog/posts"],
    });

    const latestPosts = posts.slice(0, 3);

    if (latestPosts.length === 0) return null;

    return (
        <section className="py-20 bg-muted/30">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16 animate-fade-in-up">
                    <h2 className="text-4xl font-bold font-serif text-primary mb-4">أحدث المقالات</h2>
                    <div className="h-1 w-24 bg-secondary mx-auto rounded-full" />
                    <p className="mt-4 text-muted-foreground text-lg">تابع آخر أخبارنا ونصائحنا للحجاج والمعتمرين</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    {latestPosts.map((post, index) => (
                        <BlogCard key={post.id} post={post} delay={index * 100} />
                    ))}
                </div>

                <div className="text-center animate-fade-in-up delay-300">
                    <Button asChild size="lg" variant="outline" className="gap-2">
                        <Link href="/blog">
                            عرض كل المقالات
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}

function BlogCard({ post, delay }: { post: BlogPost; delay: number }) {
    return (
        <Card
            className="border-none shadow-lg hover:shadow-2xl transition-all duration-300 bg-white group overflow-hidden animate-fade-in-up h-full flex flex-col"
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className="relative h-48 overflow-hidden">
                <img
                    src={post.coverImage || "/images/placeholder.jpg"}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-primary/10 group-hover:bg-primary/0 transition-colors duration-300" />
            </div>
            <CardContent className="p-6 flex flex-col flex-grow">
                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {post.publishedAt ? format(new Date(post.publishedAt), "d MMMM yyyy", { locale: ar }) : "-"}
                    </div>
                    {post.authorName && (
                        <div className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {post.authorName}
                        </div>
                    )}
                </div>

                <h3 className="text-xl font-bold font-serif text-primary mb-3 line-clamp-2 group-hover:text-secondary transition-colors">
                    <Link href={`/blog/${post.slug}`}>
                        {post.title}
                    </Link>
                </h3>

                <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-grow">
                    {post.summary}
                </p>

                <Button asChild variant="link" className="p-0 h-auto text-secondary hover:text-secondary/80 self-start mt-auto">
                    <Link href={`/blog/${post.slug}`}>
                        اقرأ المزيد
                        <ArrowRight className="w-4 h-4 mr-1" />
                    </Link>
                </Button>
            </CardContent>
        </Card>
    );
}
