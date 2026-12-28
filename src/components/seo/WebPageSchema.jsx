import React from 'react';
import JsonLd from './JsonLd';
import { siteConfig } from '@/config/site';

const SITE_URL = siteConfig.url;

const toAbsolute = (url) => {
  if (!url) return SITE_URL;
  if (url.startsWith('http')) return url;
  return `${SITE_URL}${url.startsWith('/') ? url : `/${url}`}`;
};

export default function WebPageSchema({
  type = 'WebPage',
  title,
  description,
  url,
  items = [],
  datePublished,
  dateModified,
}) {
  if (!title || !url) return null;

  const absoluteUrl = toAbsolute(url);

  const schema = {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${absoluteUrl}#webpage`,
    "name": title,
    "description": description,
    "url": absoluteUrl,
    "inLanguage": "en-IN",
    "isPartOf": {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      "name": siteConfig.name,
      "url": SITE_URL,
    },
    "publisher": { "@id": `${SITE_URL}/#organization` },
  };

  if (datePublished) schema.datePublished = datePublished;
  if (dateModified) schema.dateModified = dateModified;

  const listItems = (items || []).filter((item) => item?.name && item?.url);
  if (listItems.length > 0) {
    schema.mainEntity = {
      "@type": "ItemList",
      "numberOfItems": listItems.length,
      "itemListElement": listItems.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": item.name,
        "url": toAbsolute(item.url),
      })),
    };
  }

  if (type === 'ContactPage' || type === 'AboutPage') {
    schema.mainEntity = schema.mainEntity || { "@id": `${SITE_URL}/#organization` };
  }

  return <JsonLd data={schema} id={`schema-${type.toLowerCase()}`} />;
}
