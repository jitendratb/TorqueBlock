import Breadcrumb from '@/components/atoms/BreadCrumb';
import WebPageSchema from '@/components/seo/WebPageSchema';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import TyreClient from '../Components/TyreComponent/TyreClient';
import TyresPageBanner from '../Components/TyresPageBanner';
import CategoryService from '@/services/categoryService';
import RefreshButton from '../Components/RefreshButton';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
    title: 'Buy Motorcycle & Superbike Tyres Online in India',
    description: 'Shop motorcycle and superbike tyres from Pirelli, Michelin, Metzeler, Bridgestone, Apollo, CEAT and MRF by riding style, size and price. Delivered across India.',
    path: '/tyres',
    keywords: [
        'motorcycle tyres online India',
        'buy bike tyres online',
        'superbike tyres India',
        'motorcycle tyre price India',
        'tubeless motorcycle tyres',
        'radial motorcycle tyres',
        'sport touring tyres',
        'super sport tyres',
        'adventure dual sport tyres',
        'cruiser motorcycle tyres',
        'off-road motorcycle tyres',
        'racing slick tyres',
        'Pirelli motorcycle tyres',
        'Michelin motorcycle tyres',
        'Metzeler motorcycle tyres',
        'Bridgestone motorcycle tyres',
        'Apollo bike tyres',
        'CEAT bike tyres',
        'MRF bike tyres',
        'motorcycle tyres Bangalore',
    ],
    imageAlt: 'Motorcycle and superbike tyres at Torque Block',
});

const BREADCRUMB_ITEMS = [{ label: 'Tyres', isLast: true }];

export default async function TyresPage() {
    let categories = [];
    let hasError = false;

    try {
        const response = await CategoryService?.getCategory();
        categories = Array.isArray(response) ? response : [];
    } catch (error) {
        console.error('[TyresPage] Error fetching categories:', error);
        hasError = true;
    }

    const schemaItems = categories.map((cat) => ({
        name: cat?.name || 'Category',
        url: `/category/${cat?.identifier || cat?.slug || cat?._id || ''}`
    }));

    return (
        <main className="">
            <WebPageSchema
                type="CollectionPage"
                title="Buy Motorcycle & Superbike Tyres Online in India"
                description="Motorcycle and superbike tyres from Pirelli, Michelin, Metzeler, Bridgestone, Apollo, CEAT, MRF and more, grouped by riding style."
                url="/tyres"
                items={schemaItems}
            />
            <BreadcrumbSchema items={[{ label: 'Home', url: '/' }, { label: 'Tyres', url: '/tyres' }]} />


            <div className="space-y-4 pb-4">
                <Breadcrumb items={BREADCRUMB_ITEMS} />
                <TyresPageBanner />
                {!hasError && categories.length > 0 ? (
                    categories.map((data, index) => (
                        <section key={data?._id || data?.name} aria-label={`${data?.name} Tyres`}>
                            <TyreClient 
                                categoryId={data?._id} 
                                title={data?.name} 
                                showWhyBuy={index === categories.length - 1} 
                            />
                        </section>
                    ))
                ) : (
                    <div className="flex min-h-[40vh] items-center justify-center rounded-xl bg-zinc-900/30 border border-zinc-800/50 p-8 text-center mt-6">
                        <div className="space-y-3">
                            <h2 className="text-xl font-semibold text-zinc-200">
                                {hasError ? "Unable to load categories" : "No categories available"}
                            </h2>
                            <p className="text-zinc-400">
                                {hasError
                                    ? "We're experiencing some technical difficulties. Please try again later."
                                    : "We couldn't find any tyre categories at the moment."}
                            </p>
                            <RefreshButton />
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}