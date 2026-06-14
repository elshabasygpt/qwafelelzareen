
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Layout from "@/components/layout";
import { Loader2 } from "lucide-react";
import NotFound from "@/pages/not-found";

export default function DynamicPage() {
    const { slug } = useParams();
    const { data: page, isLoading } = useQuery({
        queryKey: ['page', slug],
        queryFn: () => slug ? api.pages.getBySlug(slug) : null,
        enabled: !!slug
    });

    if (isLoading) {
        return (
            <Layout>
                <div className="flex justify-center items-center min-h-[50vh]">
                    <Loader2 className="animate-spin h-8 w-8 text-primary" />
                </div>
            </Layout>
        );
    }

    if (!page || !page.isPublished) {
        return <NotFound />;
    }

    return (
        <Layout>
            <div className="container mx-auto px-4 py-12">
                <h1 className="text-4xl font-bold font-serif text-primary mb-8 text-center">{page.title}</h1>
                <div
                    className="prose prose-lg mx-auto bg-white p-8 rounded-lg shadow-sm"
                    dangerouslySetInnerHTML={{ __html: page.content }}
                />
            </div>
        </Layout>
    );
}
