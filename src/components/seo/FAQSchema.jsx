import React from "react";
import JsonLd from "./JsonLd";
import { normalizeFaqs } from "@/utils/faqs";

export default function FAQSchema({ faqs = [] }) {
  const items = normalizeFaqs(faqs).filter(
    (faq) => typeof faq.question === "string" && typeof faq.answer === "string"
  );
  if (items.length === 0) return null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return <JsonLd data={schema} id="faq-schema" />;
}
