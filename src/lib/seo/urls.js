export function blogSlug(blog) {
  const raw = blog?.blogid || blog?.slug || blog?.header || "";
  return String(raw)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

export function sizeSlugFromIdentifier(identifier, tyreSlug) {
  if (!identifier || !tyreSlug) return "";
  const prefix = `${tyreSlug}-`;
  return identifier.startsWith(prefix) ? identifier.slice(prefix.length) : "";
}
