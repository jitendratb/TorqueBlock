import React from 'react'
import Breadcrumb from '@/components/atoms/BreadCrumb';
import WebPageSchema from '@/components/seo/WebPageSchema';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import TubesClint from '../Components/TubesComponents/TubesClint'
import TubesPageBanner from '../Components/TubesComponents/TubesPageBanner'
import TubesService from '@/services/TubesService';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
    title: 'Motorcycle Inner Tubes Online in India',
    description: "Buy motorcycle inner tubes online by tyre size. Find the right tube for your bike's front or rear tyre, with delivery across India.",
    path: '/tubes',
    keywords: [
        'motorcycle inner tube',
        'bike tyre tube online',
        'motorcycle tube price India',
        'butyl tube motorcycle',
        '17 inch motorcycle tube',
        '18 inch motorcycle tube',
        '19 inch motorcycle tube',
        'tube type motorcycle tyres',
        'motorcycle tube Bangalore',
    ],
    imageAlt: 'Motorcycle inner tubes at Torque Block',
});

const BREADCRUMB_ITEMS = [{ label: 'Tubes', isLast: true }];

export default async function Tubes() {
    const Tubes = await TubesService.getTube({ params: { page: 1, limit: 16 } })
    return (
        <main className="w-full">
            <WebPageSchema
                type="CollectionPage"
                title="Motorcycle Inner Tubes Online in India"
                description="Motorcycle inner tubes by tyre size, with delivery across India."
                url="/tubes"
                items={(Tubes?.data || [])
                    .filter((tube) => tube?.identifier && tube?.name)
                    .map((tube) => ({ name: tube.name, url: `/tubes/${tube.identifier}` }))}
            />
            <BreadcrumbSchema items={[{ label: 'Tubes', href: '/tubes' }]} />
            <div className="space-y-4 pb-4">
                <Breadcrumb items={BREADCRUMB_ITEMS} />
                <TubesPageBanner />
                <section>
                    <TubesClint initailTubes={Tubes} />
                </section>
            </div>
        </main>
    )
}