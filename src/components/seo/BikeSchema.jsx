import React from "react";
import JsonLd from "./JsonLd";
import { siteConfig } from "@/config/site";
import { bikeDisplayName, bikeImage, bikeSizes, bikeTyreFamilies } from "@/lib/seo/bike";

const SITE_URL = siteConfig.url;

export default function BikeSchema({ bike, slug }) {
  if (!bike) return null;

  const name = bikeDisplayName(bike);
  const pageSlug = slug || bike.identifier || "";
  const url = `${SITE_URL}/motorcycles/${pageSlug}`;
  const { front, rear } = bikeSizes(bike);

  const sizeLine = [
    front.length ? `Front tyre size: ${front.join(", ")}.` : "",
    rear.length ? `Rear tyre size: ${rear.join(", ")}.` : "",
  ].filter(Boolean).join(" ");

  const description = [
    bike.shortDescription || bike.seo?.description || `Tyre sizes and compatible tyres for the ${name}.`,
    sizeLine,
  ].filter(Boolean).join(" ");

  const tyres = bikeTyreFamilies(bike);

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: `${name} Tyres`,
    description,
    inLanguage: "en-IN",
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: siteConfig.name,
      url: SITE_URL,
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  const image = bikeImage(bike);
  if (image) {
    schema.primaryImageOfPage = { "@type": "ImageObject", url: image };
  }

  if (tyres.length > 0) {
    schema.mainEntity = {
      "@type": "ItemList",
      name: `Tyres for ${name}`,
      numberOfItems: tyres.length,
      itemListElement: tyres.map((tyre, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tyre.name,
        url: `${SITE_URL}/tyres/${tyre.slug}`,
      })),
    };
  }

  return <JsonLd data={schema} id={`bike-schema-${pageSlug || "detail"}`} />;
}
