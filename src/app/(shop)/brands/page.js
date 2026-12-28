import React from 'react';
import Breadcrumb from '@/components/atoms/BreadCrumb';
import BrandsClient from '../Components/BrandsComponents/BrandsClient';
import brandServiceInstance from '@/services/brandService';
import WebPageSchema from "@/components/seo/WebPageSchema";
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import { cache } from 'react';
import { buildMetadata } from '@/lib/seo/metadata';

const getBrand = cache(async () => {
  try {
    return await brandServiceInstance.getBrands({ isActive: true });
  } catch (error) {
    console.error("Error fetching brands:", error);
    return [];
  }
});

export const metadata = buildMetadata({
  title: "Motorcycle Tyre Brands: Pirelli, Michelin, Metzeler & More",
  description: "Shop motorcycle tyres by brand: Pirelli, Michelin, Metzeler, Bridgestone, Apollo, CEAT, MRF, Maxxis, Vredestein, Eurogrip, Reise, Avon and Ralco.",
  path: "/brands",
  keywords: [
    "motorcycle tyre brands India",
    "best bike tyre brands",
    "Pirelli motorcycle tyres India",
    "Michelin motorcycle tyres India",
    "Metzeler tyres India",
    "Bridgestone motorcycle tyres India",
    "Apollo bike tyres",
    "CEAT bike tyres",
    "MRF bike tyres",
    "Maxxis motorcycle tyres",
    "Vredestein motorcycle tyres",
    "Eurogrip bike tyres",
    "Reise motorcycle tyres",
    "Avon motorcycle tyres",
    "Ralco tyres",
  ],
  imageAlt: "Motorcycle tyre brands at Torque Block",
});

async function Brands() {
  const brands = await getBrand();

  const breadcrumbItems = [
    { label: 'Home', url: '/' },
    { label: 'Brands', url: '/brands', isLast: true }
  ];

  const schemaItems = (brands || []).map((brand) => ({
    name: brand.name ? `${brand.name} motorcycle tyres` : "",
    url: `/brands/${brand.identifier || brand.name?.toLowerCase().replace(/ /g, '-') || ''}`
  }));

  return (
    <>
      <BreadcrumbSchema items={breadcrumbItems} />
      <WebPageSchema
        type="CollectionPage"
        title="Motorcycle Tyre Brands"
        description="Motorcycle tyre brands available at Torque Block, including Pirelli, Michelin, Metzeler, Bridgestone, Apollo, CEAT and MRF."
        url="/brands"
        items={schemaItems}
      />
      <main className="">
        <h1 className="sr-only">Motorcycle Tyre Brands</h1>
        <div className="">
          <Breadcrumb items={[{ label: 'Brands', isLast: true }]} />
            <BrandsClient brands={brands || []} />
        </div>
      </main>
    </>
  );
}

export default Brands;