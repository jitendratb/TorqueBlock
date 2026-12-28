import React from 'react';
import Breadcrumb from '@/components/atoms/BreadCrumb';
import dynamic from 'next/dynamic';
const BikesClient = dynamic(() => import('../Components/TyreComponent/BikesClient'), { ssr: true, loading: () => <div className="min-h-[500px] w-full animate-pulse bg-zinc-900 rounded-xl mt-4" /> });
import vehicleService from '@/services/vehicleService';
import WebPageSchema from '@/components/seo/WebPageSchema';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import { buildMetadata } from '@/lib/seo/metadata';
import { bikeDisplayName } from '@/lib/seo/bike';

export const metadata = buildMetadata({
  title: 'Motorcycle Tyre Sizes by Bike Model',
  description: 'Find front and rear tyre sizes and compatible tyres for KTM, Triumph, Kawasaki, Harley-Davidson, BMW, Ducati, Royal Enfield, Honda and more.',
  path: '/motorcycles',
  keywords: [
    'motorcycle tyre size chart',
    'bike tyre size by model',
    'front and rear tyre size',
    'tyres for my bike',
    'superbike tyres by model',
    'KTM tyres',
    'Triumph motorcycle tyres',
    'Kawasaki tyres',
    'Harley Davidson tyres',
    'BMW motorcycle tyres',
    'Ducati tyres',
    'Royal Enfield tyres',
    'Honda bike tyres',
    'Suzuki bike tyres',
    'Yamaha bike tyres',
  ],
  imageAlt: 'Motorcycle tyre sizes by bike model at Torque Block',
});

export const revalidate = 300;

export default async function BikesPage() {
  let initialBrands = [];
  try {
    initialBrands = await vehicleService.getVehicleBrands();
  } catch (error) {
    console.error("Error fetching vehicle brands:", error);
  }

  const breadcrumbItems = [
    { label: 'Motorcycles', isLast: true },
  ];

  const brandsArray = Array.isArray(initialBrands) ? initialBrands : initialBrands?.vehicleBrandsData || [];
  const schemaItems = brandsArray
    .filter((bike) => bike?.identifier)
    .map((bike) => ({
      name: `${bikeDisplayName(bike)} tyres`,
      url: `/motorcycles/${bike.identifier}`,
    }));

  return (
    <>
      <WebPageSchema
        type="CollectionPage"
        title="Motorcycle Tyre Sizes by Bike Model"
        description="Front and rear tyre sizes and compatible tyres for popular motorcycles sold in India."
        url="/motorcycles"
        items={schemaItems}
      />
      <BreadcrumbSchema items={[{ label: 'Motorcycles', href: '/motorcycles' }]} />
      <div className="space-y-4">
        <Breadcrumb items={breadcrumbItems} />      
        <BikesClient initialBrands={initialBrands || []} />
      </div>
    </>
  );
}