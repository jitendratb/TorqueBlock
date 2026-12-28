export function withBrand(brand, name) {
  const cleanName = String(name || "").trim();
  const cleanBrand = String(brand || "").trim();
  if (!cleanBrand) return cleanName;
  if (!cleanName) return cleanBrand;
  return cleanName.toLowerCase().startsWith(cleanBrand.toLowerCase()) ? cleanName : `${cleanBrand} ${cleanName}`;
}
