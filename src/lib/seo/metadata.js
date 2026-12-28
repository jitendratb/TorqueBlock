import { siteConfig } from "@/config/site";

export const SITE_URL = siteConfig.url;
export const SITE_NAME = siteConfig.name;

export const DEFAULT_OG_IMAGE = {
  url: `${siteConfig.url}${siteConfig.ogImage}`,
  width: 1200,
  height: 630,
  alt: "Torque Block – premium and value performance motorcycle tyres",
};

const TITLE_SUFFIX = ` | ${SITE_NAME}`;
const MAX_TITLE_LENGTH = 65;
const BRAND_TAIL = /\s*[|\-–—]\s*torque\s*block\s*$/i;

export function absoluteUrl(path = "/") {
  if (!path || path === "/") return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pickCanonical(value, fallbackPath) {
  const url = typeof value === "string" ? value.trim() : "";
  if (url.startsWith("/") || url.startsWith(SITE_URL)) return url;
  return fallbackPath;
}

export function cleanTitle(title) {
  let text = String(title ?? "").replace(/\s+/g, " ").trim();
  while (BRAND_TAIL.test(text)) text = text.replace(BRAND_TAIL, "").trim();
  return text;
}

export function clampText(text, max = 160) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const trimmed = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  return `${trimmed.replace(/[\s,;:.\-–—|]+$/, "")}…`;
}

export function uniqueKeywords(...lists) {
  const seen = new Set();
  const keywords = [];
  for (const item of lists.flat(Infinity)) {
    if (typeof item !== "string") continue;
    for (const part of item.split(",")) {
      const keyword = part.replace(/\s+/g, " ").trim();
      const key = keyword.toLowerCase();
      if (!keyword || keyword.length > 80 || seen.has(key)) continue;
      seen.add(key);
      keywords.push(keyword);
    }
  }
  return keywords.slice(0, 20);
}

function toImageUrl(image) {
  const raw = typeof image === "string" ? image : image?.url || image?.src;
  if (typeof raw !== "string") return null;
  const url = raw.trim();
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/")) return absoluteUrl(url);
  return null;
}

function resolveImages(images, alt) {
  const seen = new Set();
  const list = [];
  for (const image of [images].flat(Infinity)) {
    const url = toImageUrl(image);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    list.push({ url, alt: (typeof image === "object" && image?.alt) || alt });
    if (list.length === 4) break;
  }
  return list.length > 0 ? list : [DEFAULT_OG_IMAGE];
}

export function resolveRobots(value, noIndex = false) {
  const text = typeof value === "string" ? value.toLowerCase() : "";
  const index = !noIndex && !text.includes("noindex");
  const follow = !text.includes("nofollow");
  return {
    index,
    follow,
    googleBot: {
      index,
      follow,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  };
}

function resolveTitle(title) {
  const text = cleanTitle(title);
  if (!text || /^torque\s*block$/i.test(text)) return { absolute: siteConfig.title };
  return text.length + TITLE_SUFFIX.length > MAX_TITLE_LENGTH ? { absolute: text } : text;
}

export function buildMetadata({
  title,
  description,
  path = "/",
  keywords = [],
  images,
  imageAlt,
  type = "website",
  robots,
  noIndex = false,
  publishedTime,
  modifiedTime,
  authors,
  tags,
} = {}) {
  const pageTitle = resolveTitle(title);
  const plainTitle = typeof pageTitle === "string" ? pageTitle : pageTitle.absolute;
  const pageDescription = clampText(description || siteConfig.description);
  const url = absoluteUrl(path);
  const ogImages = resolveImages(images, imageAlt || plainTitle);
  const keywordList = uniqueKeywords(keywords);

  const openGraph = {
    type,
    url,
    siteName: SITE_NAME,
    locale: "en_IN",
    title: plainTitle,
    description: pageDescription,
    images: ogImages,
  };

  if (type === "article") {
    if (publishedTime) openGraph.publishedTime = publishedTime;
    if (modifiedTime) openGraph.modifiedTime = modifiedTime;
    if (authors?.length) openGraph.authors = authors;
    if (tags?.length) openGraph.tags = tags;
  }

  return {
    title: pageTitle,
    description: pageDescription,
    keywords: keywordList.length > 0 ? keywordList : null,
    alternates: { canonical: url },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: plainTitle,
      description: pageDescription,
      images: ogImages.map((image) => image.url),
    },
    robots: resolveRobots(robots, noIndex),
  };
}
