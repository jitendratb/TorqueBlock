import vehicleService from '@/services/vehicleService';
import TorqueBlockApi from '@/lib/api';
import brandServiceInstance from '@/services/brandService';
import blogService from '@/services/blogService';
import compareServiceInstance from '@/services/compareService';
import trendingService from '@/services/trending.service';
import TubesService from '@/services/TubesService';
import categoryServiceInstance from '@/services/categoryService';

export const isInternalProduct = (slug) => !slug || slug.startsWith('torque-block-');

async function safeList(label, load) {
  try {
    const list = await load();
    return Array.isArray(list) ? list : [];
  } catch (err) {
    console.error(`[catalog] Failed to load ${label}:`, err?.message || err);
    return [];
  }
}

async function fetchAllBlogs() {
  const blogs = [];
  for (let page = 1; page <= 20; page += 1) {
    const res = await blogService.getAllBlogs({ page, limit: 100 });
    const batch = res?.blogs || res?.data?.blogs || [];
    blogs.push(...batch);
    const totalPages = res?.pagination?.totalPages || 1;
    if (batch.length === 0 || page >= totalPages) break;
  }
  return blogs;
}

export async function loadCatalog() {
  const [bikes, tyres, sizes, brands, blogs, compares, trendings, tubes, categories] = await Promise.all([
    safeList('motorcycles', async () => {
      const res = await vehicleService.getVehicleBrands({ limit: 1000 });
      return res?.vehicleBrandsData || res?.data || res;
    }),
    safeList('tyres', async () => {
      const res = await TorqueBlockApi.get('intent', { params: { limit: 1000 } });
      return res?.data || res;
    }),
    safeList('tyre sizes', async () => {
      const res = await TorqueBlockApi.get('size/id-list');
      return res?.data || res;
    }),
    safeList('brands', () => brandServiceInstance.getBrands({ isActive: true })),
    safeList('blogs', fetchAllBlogs),
    safeList('comparisons', async () => {
      const res = await compareServiceInstance.getAllCompare({ limit: 1000 });
      return res?.data || res;
    }),
    safeList('trending', async () => {
      const res = await trendingService.fetchAllTrending({ limit: 1000 });
      return res?.data || res;
    }),
    safeList('tubes', async () => {
      const res = await TubesService.getTube({ params: { page: 1, limit: 1000 } });
      return res?.data || res;
    }),
    safeList('categories', () => categoryServiceInstance.getCategory()),
  ]);

  return {
    bikes: bikes.filter((bike) => bike?.identifier && bike?.isActive !== false),
    tyres: tyres.filter((tyre) => !isInternalProduct(tyre?.identifier) && tyre?.isActive !== false),
    sizes,
    brands: brands.filter((brand) => brand?.isActive !== false),
    blogs,
    compares: compares.filter((comp) => comp?.identifier && comp?.isActive !== false),
    trendings: trendings.filter((trend) => trend?.slug && trend?.isActive !== false),
    tubes: tubes.filter((tube) => tube?.identifier && tube?.isDeleted !== true && (tube?.status || 'ACTIVE') === 'ACTIVE'),
    categories: categories.filter((cat) => cat?.slug && cat?.isActive !== false),
  };
}
