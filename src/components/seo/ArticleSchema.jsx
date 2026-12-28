import React from "react";
import JsonLd from "./JsonLd";
import { siteConfig } from "@/config/site";
import { blogSlug } from "@/lib/seo/urls";

const SITE_URL = siteConfig.url;

const titleCase = (value) => String(value || "")
  .toLowerCase()
  .replace(/\b\w/g, (char) => char.toUpperCase())
  .trim();

const toIsoDate = (value) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

export default function ArticleSchema({ article, slug }) {
  if (!article) return null;

  const pageSlug = slug || blogSlug(article);
  const url = `${SITE_URL}/blogs/${pageSlug}`;
  const headline = String(article?.header || article?.title || article?.metaTitle || "Motorcycle tyre guide").slice(0, 110);
  const images = [article?.image, ...(article?.images || [])]
    .map((img) => (typeof img === "string" ? img : img?.url))
    .filter((img) => typeof img === "string" && /^https?:\/\//.test(img));
  const datePublished = toIsoDate(article?.timeofCreation || article?.createdAt);
  const dateModified = toIsoDate(article?.updatedAt) || datePublished;
  const authorName = article?.editor || article?.author;

  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline,
    description: article?.metaDescription || article?.subHeader || article?.description || undefined,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: images.length > 0 ? images : [`${SITE_URL}${siteConfig.ogImage}`],
    author: authorName
      ? { "@type": "Person", name: titleCase(authorName) }
      : { "@type": "Organization", name: siteConfig.name, url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en-IN",
  };

  if (datePublished) schema.datePublished = datePublished;
  if (dateModified) schema.dateModified = dateModified;
  if (Array.isArray(article?.tags) && article.tags.length > 0) schema.keywords = article.tags.join(", ");
  const bikes = (article?.vehicleModels || []).map((model) => model?.modelName).filter(Boolean);
  if (bikes.length > 0) schema.about = bikes.map((name) => ({ "@type": "Thing", name }));

  return <JsonLd data={schema} id={`article-schema-${pageSlug}`} />;
}
