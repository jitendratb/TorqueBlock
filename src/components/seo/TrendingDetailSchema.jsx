import React from "react";
import JsonLd from "./JsonLd";
import BreadcrumbSchema from "./BreadcrumbSchema";
import { siteConfig } from "@/config/site";
import { absoluteUrl, pickCanonical } from "@/lib/seo/metadata";
import { withBrand } from "@/utils/productName";
import { offerPolicies } from "@/lib/seo/offerPolicies";

const SITE_URL = siteConfig.url;

const httpUrl = (value) => (typeof value === "string" && /^https?:\/\//.test(value) ? value : null);

export default function TrendingDetailSchema({ item }) {
  if (!item) return null;

  const slug = item.slug;
  const url = absoluteUrl(pickCanonical(item.seo?.canonicalUrl, `/trending/${slug}`));
  const product = item.productId || {};
  const brandName = product?.brand?.name
    || (typeof product?.brand === "string" && !/^[0-9a-f]{24}$/i.test(product.brand) ? product.brand : "");
  const productName = withBrand(brandName, product?.productName);
  const bikeBrand = item.bike?.bikeId?.brandId?.brandName || "";
  const bikeName = withBrand(bikeBrand, item.bike?.bikeModel || item.bike?.bikeId?.modelName);

  const images = [item.bannerImage, item.image, product?.hero?.heroImage].map(httpUrl).filter(Boolean);
  const prices = (item.tyreSizeId || []).map((size) => Number(size?.price)).filter((price) => price > 0);
  const statuses = (item.tyreSizeId || []).map((size) => size?.availability).filter(Boolean);
  const inStock = statuses.length === 0 || statuses.some((status) => status === "in_stock" || status === "Limited_stock");
  const availability = inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";

  const article = {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: String(item.name || productName || "Motorcycle tyre recommendation").slice(0, 110),
    description: item.shortDescription || item.seo?.metaDescription,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: images.length > 0 ? images : [`${SITE_URL}${siteConfig.ogImage}`],
    author: { "@type": "Organization", name: siteConfig.name, url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en-IN",
    ...(item.createdAt ? { datePublished: new Date(item.createdAt).toISOString() } : {}),
    ...(item.updatedAt ? { dateModified: new Date(item.updatedAt).toISOString() } : {}),
  };

  const about = [];
  if (bikeName) about.push({ "@type": "Thing", name: bikeName });

  const graph = [article];

  if (productName && prices.length > 0) {
    const lowPrice = Math.min(...prices);
    const highPrice = Math.max(...prices);
    const productSchema = {
      "@type": "Product",
      "@id": `${url}#product`,
      name: productName,
      description: item.shortDescription || product?.description,
      image: images.length > 0 ? images : [`${SITE_URL}${siteConfig.ogImage}`],
      category: "Motorcycle Tyres",
      url,
      ...(brandName ? { brand: { "@type": "Brand", name: brandName } } : {}),
      offers: lowPrice === highPrice
        ? {
          "@type": "Offer",
          url,
          priceCurrency: "INR",
          price: lowPrice,
          availability,
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@id": `${SITE_URL}/#organization` },
          ...offerPolicies(),
        }
        : {
          "@type": "AggregateOffer",
          url,
          priceCurrency: "INR",
          lowPrice,
          highPrice,
          offerCount: prices.length,
          availability,
          seller: { "@id": `${SITE_URL}/#organization` },
          ...offerPolicies(),
        },
    };
    graph.push(productSchema);
    about.push({ "@id": `${url}#product` });
  }

  if (about.length > 0) article.about = about;

  const breadcrumbItems = [
    { label: "Trending", href: "/trending" },
    { label: item.name || "Trending pick", href: `/trending/${slug}` },
  ];

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} id={`trending-detail-${item._id || slug}`} />
      <BreadcrumbSchema items={breadcrumbItems} />
    </>
  );
}
