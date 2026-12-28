const sizeText = (size) => {
  if (!size) return "";
  if (typeof size === "string") return size.trim();
  return String(size.size || size.name || size.label || "").trim();
};

const uniqueSizes = (sizes) => [...new Set((sizes || []).map(sizeText).filter(Boolean))];

export function bikeBrandName(bike) {
  const brand = bike?.bikeBrandId?.brandName || bike?.bikeBrand?.brandName || bike?.bikeBrand;
  return typeof brand === "string" ? brand.trim() : "";
}

export function bikeDisplayName(bike) {
  const model = String(bike?.bikeModel || bike?.title || "").trim();
  const brand = bikeBrandName(bike);
  if (!model) return brand || "Motorcycle";
  if (!brand || model.toLowerCase().startsWith(brand.toLowerCase())) return model;
  return `${brand} ${model}`;
}

export function bikeSizes(bike) {
  return { front: uniqueSizes(bike?.frontSizes), rear: uniqueSizes(bike?.rearSizes) };
}

export function bikeImage(bike) {
  const candidates = [bike?.hero?.banner, bike?.gallery?.[0]?.url, bike?.heroImage];
  const url = candidates.find((value) => typeof value === "string" && /^https?:\/\//.test(value.trim()));
  return url ? url.trim() : null;
}

export function bikeTyreFamilies(bike) {
  const seen = new Set();
  const families = [];
  for (const product of bike?.products || []) {
    const family = product?.familyId;
    const slug = family?.identifier;
    const name = family?.productName;
    if (!slug || !name || slug.startsWith("torque-block-") || seen.has(slug)) continue;
    seen.add(slug);
    families.push({ slug, name });
  }
  return families;
}
