import Breadcrumb from '@/components/atoms/BreadCrumb';
import blogService from '@/services/blogService';
import React from 'react';
import dynamic from 'next/dynamic';
const BlogDetailsClient = dynamic(() => import('../Components/BlogDetailsClient'), { ssr: true, loading: () => <div className="min-h-[500px] w-full animate-pulse bg-zinc-900 rounded-xl mt-4" /> });
import { cache } from "react";
import { notFound } from "next/navigation";
import ArticleSchema from "@/components/seo/ArticleSchema";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { buildMetadata } from "@/lib/seo/metadata";
import { blogSlug } from "@/lib/seo/urls";

const findBlogIdBySlug = cache(async (slug) => {
    for (let page = 1; page <= 10; page += 1) {
        const { blogs = [], pagination = {} } = await blogService.getAllBlogs({ page, limit: 100 });
        const match = blogs.find((item) => blogSlug(item) === slug);
        if (match?._id) return match._id;
        if (blogs.length === 0 || page >= (pagination.totalPages || 1)) break;
    }
    return null;
});

const getBlog = cache(async (slug) => {
    const direct = await blogService.getBlogById(slug);
    if (direct?.blogData) return direct.blogData;

    const id = await findBlogIdBySlug(slug);
    if (!id) return null;
    const byId = await blogService.getBlogById(id);
    return byId?.blogData || null;
});

const titleCase = (value) => String(value || '')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const blog = await getBlog(slug);
    if (!blog) notFound();

    const title = blog?.metaTitle || blog?.header || "Motorcycle Tyre Guide";
    const bikes = (blog?.vehicleModels || []).map((model) => model?.modelName).filter(Boolean);
    const published = blog?.timeofCreation || blog?.createdAt;

    return buildMetadata({
        title,
        description: blog?.metaDescription || blog?.subHeader || `${title} – motorcycle tyre advice from Torque Block.`,
        path: `/blogs/${blogSlug(blog) || slug}`,
        keywords: [
            blog?.metaKeyWords,
            blog?.tags,
            bikes.map((bike) => `${bike} tyres`),
        ],
        images: [blog?.image, ...(blog?.images || [])],
        imageAlt: blog?.header || title,
        type: "article",
        publishedTime: published,
        modifiedTime: blog?.updatedAt || published,
        authors: blog?.editor ? [titleCase(blog.editor)] : undefined,
        tags: blog?.tags,
    });
}

async function Blog({ params }) {
    const { slug } = await params;
    const blog = await getBlog(slug);

    if (!blog) {
        notFound();
    }

    const canonicalSlug = blogSlug(blog) || slug;
    const displayName = blog?.header || slug.replace(/-/g, ' ');
    const breadcrumbItems = [
        { label: 'Blogs', href: '/blogs' },
        { label: displayName, href: `/blogs/${canonicalSlug}`, isLast: true },
    ];

    return (
        <main className="min-h-screen pb-4 font-[Inter,sans-serif] overflow-x-hidden">
            <div className="">
                <Breadcrumb items={breadcrumbItems} />
            </div>
            <BlogDetailsClient blog={blog} />
            <ArticleSchema article={blog} slug={canonicalSlug} />
            <BreadcrumbSchema items={breadcrumbItems} />
        </main>
    );
}

export default Blog;
