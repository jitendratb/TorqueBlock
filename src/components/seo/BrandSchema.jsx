import React from "react";
import JsonLd from "./JsonLd";
import { siteConfig } from "@/config/site";

const SITE_URL = siteConfig.url;

const httpUrl = (value) => (typeof value === "string" && /^https?:\/\//.test(value) ? value : null);

export default function BrandSchema({ brand, slug }) {
  if (!brand) return null;

  const name = brand.name || "Tyre Brand";
  const schema = {
    "@context": "https://schema.org",
    "@type": "Brand",
    "@id": `${SITE_URL}/brands/${slug}#brand`,
    name,
    url: `${SITE_URL}/brands/${slug}`,
    description: brand.aiSummary || brand.metaDescription || brand.shortDescription || `${name} motorcycle tyres available at ${siteConfig.name}.`,
  };

  const logo = httpUrl(brand.brandLogo);
  const image = httpUrl(brand.brandBanner) || httpUrl(brand.featuredData?.featureImg);
  if (logo) schema.logo = logo;
  if (image) schema.image = image;

  return <JsonLd data={schema} id={`brand-schema-${slug || "detail"}`} />;
}
