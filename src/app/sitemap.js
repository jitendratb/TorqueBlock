import { siteConfig } from '@/config/site';
import { blogSlug, sizeSlugFromIdentifier } from '@/lib/seo/urls';
import { isInternalProduct, loadCatalog } from '@/lib/seo/catalog';

export const revalidate = 3600;

const baseUrl = siteConfig.url;

const STATIC_ROUTES = [
  { path: '', changeFrequency: 'daily', priority: 1.0 },
  { path: '/tyres', changeFrequency: 'daily', priority: 0.9 },
  { path: '/motorcycles', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/brands', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/category', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/tubes', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/compare', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/trending', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/blogs', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/faq', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/refer-and-earn', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/tbrn', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/shipping-policy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/return-policy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/privacy-policy', changeFrequency: 'yearly', priority: 0.2 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.2 },
];

const toDate = (value) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

const toImages = (...candidates) => {
  const urls = candidates
    .flat(Infinity)
    .map((img) => (typeof img === 'string' ? img : img?.url))
    .filter((url) => typeof url === 'string' && /^https:\/\/[^\s&<>"']+$/.test(url.trim()))
    .map((url) => url.trim());
  return [...new Set(urls)].slice(0, 5);
};

const entry = (path, { lastModified, changeFrequency = 'weekly', priority = 0.7, images } = {}) => ({
  url: `${baseUrl}${path}`,
  ...(lastModified ? { lastModified } : {}),
  changeFrequency,
  priority,
  ...(images?.length ? { images } : {}),
});

export default async function sitemap() {
  const { bikes, tyres, sizes, brands, blogs, compares, trendings, tubes, categories } = await loadCatalog();

  const staticEntries = STATIC_ROUTES.map(({ path, changeFrequency, priority }) =>
    entry(path, { changeFrequency, priority })
  );

  const tyreEntries = tyres.map((tyre) => entry(`/tyres/${tyre.identifier}`, {
    lastModified: toDate(tyre.updatedAt),
    priority: 0.9,
    images: toImages(tyre?.hero?.heroImage),
  }));

  const sizeEntries = sizes
    .map((size) => {
      const tyreSlug = size?.availableTyres?.identifier;
      const sizeSlug = sizeSlugFromIdentifier(size?.identifier, tyreSlug);
      const isRealSize = /^\d/.test(String(size?.size || '').trim());
      if (isInternalProduct(tyreSlug) || !sizeSlug || !isRealSize) return null;
      return entry(`/tyres/${tyreSlug}/${sizeSlug}`, {
        lastModified: toDate(size.updatedAt),
        priority: 0.8,
      });
    })
    .filter(Boolean);

  const bikeEntries = bikes.map((bike) => entry(`/motorcycles/${bike.identifier}`, {
    lastModified: toDate(bike.updatedAt),
    priority: 0.8,
    images: toImages(bike?.hero?.banner, bike?.gallery),
  }));

  const brandEntries = brands
    .map((brand) => ({ brand, slug: brand?.identifier || brand?.name?.toLowerCase().replace(/\s+/g, '-') }))
    .filter(({ slug }) => slug)
    .map(({ brand, slug }) => entry(`/brands/${slug}`, {
      lastModified: toDate(brand.updatedAt),
      priority: 0.8,
      images: toImages(brand?.brandBanner, brand?.brandLogo),
    }));

  const categoryEntries = categories.map((cat) => entry(`/category/${cat.slug}`, {
    lastModified: toDate(cat.updatedAt),
    priority: 0.8,
    images: toImages(cat?.bannerImage, cat?.image),
  }));

  const tubeEntries = tubes.map((tube) => entry(`/tubes/${tube.identifier}`, {
    lastModified: toDate(tube.updatedAt),
    priority: 0.6,
    images: toImages(tube?.images),
  }));

  const compareEntries = compares.map((comp) => entry(`/compare/${comp.identifier}`, {
    lastModified: toDate(comp.updatedAt),
    priority: 0.7,
  }));

  const trendingEntries = trendings.map((trend) => entry(`/trending/${trend.slug}`, {
    lastModified: toDate(trend.updatedAt),
    priority: 0.7,
    images: toImages(trend?.bannerImage, trend?.image),
  }));

  const blogEntries = blogs
    .map((blog) => ({ blog, slug: blogSlug(blog) }))
    .filter(({ slug }) => slug)
    .map(({ blog, slug }) => entry(`/blogs/${slug}`, {
      lastModified: toDate(blog.updatedAt || blog.timeofCreation),
      priority: 0.6,
      images: toImages(blog?.image),
    }));

  const all = [
    ...staticEntries,
    ...tyreEntries,
    ...sizeEntries,
    ...bikeEntries,
    ...brandEntries,
    ...categoryEntries,
    ...tubeEntries,
    ...compareEntries,
    ...trendingEntries,
    ...blogEntries,
  ];

  const seen = new Set();
  return all.filter((item) => (seen.has(item.url) ? false : (seen.add(item.url), true)));
}
