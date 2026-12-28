import Breadcrumb from '@/components/atoms/BreadCrumb';
import dynamic from 'next/dynamic';
const BlogsClient = dynamic(() => import('./Components/BlogsClient'), { ssr: true, loading: () => <div className="min-h-[500px] w-full animate-pulse bg-zinc-900 rounded-xl mt-4" /> });
import blogService from '@/services/blogService';
import WebPageSchema from '@/components/seo/WebPageSchema';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import { buildMetadata } from '@/lib/seo/metadata';
import { blogSlug } from '@/lib/seo/urls';

export async function generateMetadata({ searchParams }) {
  const page = Math.max(1, parseInt((await searchParams)?.page || '1', 10) || 1);
  const title = 'Motorcycle Tyre Guides, Reviews & Comparisons';

  return buildMetadata({
    title: page > 1 ? `${title} – Page ${page}` : title,
    description: 'Motorcycle tyre guides from Torque Block: fitment advice for popular bikes, tyre reviews, brand comparisons and maintenance tips for Indian riders.',
    path: page > 1 ? `/blogs?page=${page}` : '/blogs',
    keywords: [
      'motorcycle tyre guide',
      'bike tyre reviews',
      'best tyres for my bike',
      'motorcycle tyre comparison',
      'tyre fitment guide',
      'motorcycle tyre maintenance tips',
      'motorcycle tyre pressure',
      'superbike tyre reviews India',
      'Pirelli vs Michelin',
      'Metzeler tyre review',
    ],
    imageAlt: 'Motorcycle tyre guides and reviews from Torque Block',
  });
}

export default async function BlogsPage({ searchParams }) {
    const resolvedParams = await searchParams;
    const page = parseInt(resolvedParams?.page || '1', 10);
    const limit = parseInt(resolvedParams?.limit || '22', 10);

    let blogs = [];
    let pagination = {};
    let fetchError = null;

    try {
        const data = await blogService.getAllBlogs({ page, limit });
        blogs = data?.blogs || [];
        pagination = data?.pagination || {};
    } catch (err) {
        console.error('[BlogsPage] Failed to fetch blogs:', err?.message ?? err);
        fetchError = true;
    }

    const breadcrumbItems = [
        { label: 'Blogs', isLast: true },
    ];

    const schemaItems = blogs
        .map((blog) => ({ name: blog.header || blog.title, slug: blogSlug(blog) }))
        .filter((item) => item.name && item.slug)
        .map((item) => ({ name: item.name, url: `/blogs/${item.slug}` }));

    return (
        <>
            <WebPageSchema
                type="CollectionPage"
                title="Motorcycle Tyre Guides, Reviews & Comparisons"
                description="Motorcycle tyre guides, reviews, comparisons and maintenance tips for Indian riders."
                url={page > 1 ? `/blogs?page=${page}` : '/blogs'}
                items={schemaItems}
            />
            <BreadcrumbSchema items={[{ label: 'Blogs', href: '/blogs' }]} />
            <main className="min-h-screen">
                <h1 className="sr-only">Torque Block Motorcycle Blogs & Guides</h1>
                <Breadcrumb items={breadcrumbItems} />
                <div className="py-4">
                    <BlogsClient blogs={blogs} pagination={pagination} />
                </div>
            </main>
        </>
    );
}