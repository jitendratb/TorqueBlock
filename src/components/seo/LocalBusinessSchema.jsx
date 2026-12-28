import React from "react";
import JsonLd from "./JsonLd";
import { siteConfig } from "@/config/site";
import { returnPolicySchema } from "@/lib/seo/offerPolicies";

const SITE_URL = siteConfig.url;

const postalAddress = (location) => ({
  "@type": "PostalAddress",
  streetAddress: location.streetAddress,
  addressLocality: location.locality,
  addressRegion: location.region,
  postalCode: location.postalCode,
  addressCountry: location.country,
});

export default function LocalBusinessSchema() {
  const [headquarters, ...otherHubs] = siteConfig.locations;
  const sameAs = Object.values(siteConfig.socials).filter(Boolean);

  const organization = {
    "@type": "AutoPartsStore",
    "@id": `${SITE_URL}/#organization`,
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}${siteConfig.logo}`,
      width: 600,
      height: 292,
    },
    image: `${SITE_URL}${siteConfig.ogImage}`,
    description: siteConfig.description,
    telephone: siteConfig.phone,
    email: siteConfig.email,
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    address: postalAddress(headquarters),
    hasMap: headquarters.mapUrl,
    areaServed: { "@type": "Country", name: "India" },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "18:00",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      telephone: siteConfig.phone,
      email: siteConfig.email,
      areaServed: "IN",
    },
    knowsAbout: [
      "Motorcycle tyres",
      "Superbike tyres",
      "Motorcycle tyre sizes and fitment",
      "Tubeless and radial motorcycle tyres",
      "Motorcycle inner tubes",
    ],
    hasMerchantReturnPolicy: returnPolicySchema(),
    sameAs,
  };

  if (otherHubs.length > 0) {
    organization.department = otherHubs.map((hub) => ({
      "@type": "AutoPartsStore",
      name: `${siteConfig.name} ${hub.name}`,
      telephone: siteConfig.phone,
      address: postalAddress(hub),
      hasMap: hub.mapUrl,
    }));
  }

  const website = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: siteConfig.name,
    description: siteConfig.description,
    inLanguage: "en-IN",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <JsonLd
      id="site-schema"
      data={{ "@context": "https://schema.org", "@graph": [organization, website] }}
    />
  );
}
