import Layout from "@/components/layout";
import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { BlogPost, BlogCategory } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calendar, User, ArrowRight, Loader2, Share2, Eye, Download, Video } from "lucide-react";
import { formatDate } from "@/lib/utils";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

export default function BlogPostDetail() {
    const [match, params] = useRoute("/blog/:slug");
    const slug = params?.slug;

    const { data: post, isLoading } = useQuery<BlogPost>({
        queryKey: [`/api/blog/posts/${slug}`],
        enabled: !!slug,
        retry: false,
    });

    useEffect(() => {
        if (post) {
            document.title = `${post.title} | قوافل الزائرين`;

            // Optional: Update meta description
            const metaDescription = document.querySelector('meta[name="description"]');
            if (metaDescription) {
                metaDescription.setAttribute("content", post.summary || "");
            }
        }
        return () => {
            document.title = "قوافل الزائرين"; // Reset or default
        };
    }, [post]);

    const { data: categories = [] } = useQuery<BlogCategory[]>({
        queryKey: ["/api/blog/categories"],
        queryFn: async () => {
            const res = await fetch("/api/blog/categories");
            if (!res.ok) throw new Error("Failed to fetch categories");
            return res.json();
        }
    });

    // Fetch related posts (simple implementation: same category, exclude current)
    const { data: relatedPosts = [] } = useQuery<BlogPost[]>({
        queryKey: ["/api/blog/posts", post?.categoryId],
        queryFn: async () => {
            if (!post?.categoryId) return [];
            const res = await fetch(`/api/blog/posts?categoryId=${post.categoryId}`);
            if (!res.ok) return [];
            return res.json();
        },
        enabled: !!post?.categoryId,
    });

    const filteredRelatedPosts = relatedPosts
        .filter(p => p.id !== post?.id)
        .slice(0, 3);

    const getCategoryName = (id: number | null) => {
        if (!id) return "عام";
        const category = categories.find((c) => c.id === id);
        return category ? category.name : "عام";
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: post?.title,
                text: post?.summary || "",
                url: window.location.href,
            }).catch(console.error);
        } else {
            // Fallback
            navigator.clipboard.writeText(window.location.href);
            // Could add toast here
        }
    };

    if (isLoading) {
        return (
            <Layout>
                <div className="min-h-screen flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </Layout>
        );
    }

    if (!post) {
        return <NotFound />;
    }

    return (
        <Layout>
            <article className="min-h-screen bg-background pb-20">
                {/* Hero / Cover */}
                {post.coverImage ? (
                    <div className="relative w-full h-[400px] md:h-[500px]">
                        <img
                            src={post.coverImage}
                            alt={post.title}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40" />
                        <div className="absolute bottom-0 left-0 right-0 p-8 container mx-auto">
                            <Badge className="mb-4 bg-primary text-white hover:bg-primary/90">
                                {getCategoryName(post.categoryId)}
                            </Badge>
                            <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                                {post.title}
                            </h1>
                            <div className="flex items-center gap-6 text-white/90 text-sm md:text-base">
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    <span>{formatDate(post.publishedAt || post.createdAt || "")}</span>
                                </div>
                                {post.authorName && (
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4" />
                                        <span>{post.authorName}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <Eye className="h-4 w-4" />
                                    <span>{post.views || 0} مشاهدة</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-muted py-20 px-4 text-center">
                        <div className="container mx-auto max-w-4xl">
                            <Badge className="mb-4 bg-primary text-white">
                                {getCategoryName(post.categoryId)}
                            </Badge>
                            <h1 className="text-3xl md:text-5xl font-bold text-primary mb-6 leading-tight">
                                {post.title}
                            </h1>
                            <div className="flex justify-center items-center gap-6 text-muted-foreground">
                                <span>{formatDate(post.publishedAt || post.createdAt || "")}</span>
                                {post.authorName && <span>بواسطة {post.authorName}</span>}
                            </div>
                        </div>
                    </div>
                )}

                <div className="container mx-auto px-4 py-12 flex flex-col lg:flex-row gap-12">
                    {/* Main Article Content */}
                    <div className="w-full lg:w-2/3">
                        {/* Actions Bar */}
                        <div className="flex items-center justify-between mb-8 pb-4 border-b">
                            <Link href="/blog">
                                <Button variant="ghost" className="gap-2">
                                    <ArrowRight className="h-4 w-4" /> العودة للمدونة
                                </Button>
                            </Link>
                            <div className="flex gap-2">
                                {post.pdfUrl && (
                                    <a href={post.pdfUrl} target="_blank" rel="noopener noreferrer">
                                        <Button variant="outline" size="sm" className="gap-2">
                                            <Download className="h-4 w-4" /> تحميل PDF
                                        </Button>
                                    </a>
                                )}
                                <Button variant="outline" size="sm" className="gap-2" onClick={handleShare}>
                                    <Share2 className="h-4 w-4" /> مشاركة
                                </Button>
                            </div>
                        </div>

                        {/* Summary */}
                        {post.summary && (
                            <div className="bg-muted/30 p-6 rounded-lg border-l-4 border-primary mb-8 italic text-lg text-muted-foreground">
                                {post.summary}
                            </div>
                        )}

                        {/* Video Embed */}
                        {post.videoUrl && (
                            <div className="mb-8 aspect-video rounded-lg overflow-hidden bg-black">
                                <iframe
                                    width="100%"
                                    height="100%"
                                    src={post.videoUrl.replace("watch?v=", "embed/")}
                                    title="Video"
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            </div>
                        )}

                        {/* HTML Content */}
                        <div
                            className="prose prose-lg max-w-none prose-headings:font-bold prose-a:text-primary prose-img:rounded-lg"
                            dangerouslySetInnerHTML={{ __html: post.content }}
                        />
                    </div>

                    {/* Sidebar */}
                    <aside className="w-full lg:w-1/3 space-y-8">
                        {/* Related Posts */}
                        {filteredRelatedPosts.length > 0 && (
                            <div className="bg-card border rounded-lg p-6 shadow-sm">
                                <h3 className="font-bold text-xl mb-4 border-b pb-2">مقالات ذات صلة</h3>
                                <div className="space-y-4">
                                    {filteredRelatedPosts.map((related) => (
                                        <Link key={related.id} href={`/blog/${related.slug}`}>
                                            <div className="flex gap-4 group cursor-pointer hover:bg-muted/50 p-2 rounded-md transition-colors">
                                                {related.coverImage && (
                                                    <div className="w-20 h-20 flex-shrink-0 rounded-md overflow-hidden">
                                                        <img
                                                            src={related.coverImage}
                                                            alt={related.title}
                                                            className="w-full h-full object-cover bg-muted"
                                                        />
                                                    </div>
                                                )}
                                                <div>
                                                    <h4 className="font-semibold text-sm line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                                                        {related.title}
                                                    </h4>
                                                    <span className="text-xs text-muted-foreground mt-1 block">
                                                        {formatDate(related.publishedAt || "")}
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Categories List */}
                        <div className="bg-card border rounded-lg p-6 shadow-sm">
                            <h3 className="font-bold text-xl mb-4 border-b pb-2">التصنيفات</h3>
                            <div className="flex flex-wrap gap-2">
                                {categories.map((cat) => (
                                    <Link key={cat.id} href={`/blog?categoryId=${cat.id}`}>
                                        <Badge variant="secondary" className="cursor-pointer hover:bg-primary hover:text-white transition-colors py-2 px-3">
                                            {cat.name}
                                        </Badge>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>
            </article>
        </Layout>
    );
}
