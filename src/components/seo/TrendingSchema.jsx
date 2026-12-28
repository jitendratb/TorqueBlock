import React from "react";
import JsonLd from "./JsonLd";
import BreadcrumbSchema from "./BreadcrumbSchema";
import { siteConfig } from "@/config/site";

const SITE_URL = siteConfig.url;

export default function TrendingSchema({ trendAll = [], trendingFirst = null }) {
  const seen = new Set();
  const allItems = [trendingFirst, ...(trendAll || [])].filter((item) => {
    if (!item?.slug || seen.has(item.slug)) return false;
    seen.add(item.slug);
    return true;
  });

  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/trending#webpage`,
    "url": `${SITE_URL}/trending`,
    "name": "Trending Motorcycle Tyres & Bike Fitments",
    "description": "Motorcycle tyres Indian riders are choosing right now, with recommended tyre and size picks for popular bikes.",
    "inLanguage": "en-IN",
    "isPartOf": { "@type": "WebSite", "@id": `${SITE_URL}/#website`, "name": siteConfig.name, "url": SITE_URL },
    "publisher": { "@id": `${SITE_URL}/#organization` },
  };

  if (allItems.length > 0) {
    collectionPageSchema.mainEntity = {
      "@type": "ItemList",
      "name": "Trending motorcycle tyre picks",
      "numberOfItems": allItems.length,
      "itemListElement": allItems.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": item?.name || item?.productId?.productName,
        "url": `${SITE_URL}/trending/${item.slug}`,
      })),
    };
  }

  return (
    <>
      <JsonLd data={collectionPageSchema} id="trending-collection-schema" />
      <BreadcrumbSchema items={[{ label: "Home", href: "/" }, { label: "Trending", href: "/trending" }]} />
    </>
  );
}
