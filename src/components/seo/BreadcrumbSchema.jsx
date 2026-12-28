import React from "react";
import JsonLd from "./JsonLd";
import { siteConfig } from "@/config/site";

const SITE_URL = siteConfig.url;

const toAbsolute = (path) => {
  if (path.startsWith("http")) return path;
  if (path === "/") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};

export default function BreadcrumbSchema({ items = [] }) {
  if (!items || items.length === 0) return null;

  const first = items[0];
  const startsAtHome = (first?.href || first?.url) === "/" || /^home$/i.test(first?.label || first?.name || "");
  const trail = startsAtHome ? items : [{ label: "Home", href: "/" }, ...items];

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => {
      const path = item.href || item.url;
      return {
        "@type": "ListItem",
        position: index + 1,
        name: item.label || item.name || `Step ${index + 1}`,
        ...(path && path !== "#" ? { item: toAbsolute(path) } : {}),
      };
    }),
  };

  return <JsonLd data={schema} id="breadcrumb-schema" />;
}
