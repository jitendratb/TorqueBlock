import React from "react";
import { generateProductSchema } from "@/lib/seo/schema";
import JsonLd from "./JsonLd";

export default function ProductSchema({ product, reviewData, path }) {
  if (!product) return null;

  const schema = generateProductSchema(product, reviewData, { path });
  const identifierId = product?.identifier || product?.slug || "product";

  return <JsonLd data={schema} id={`product-schema-${identifierId}`} />;
}
