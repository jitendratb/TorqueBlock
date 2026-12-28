import { siteConfig } from "@/config/site";
import { loadCatalog } from "@/lib/seo/catalog";
import { blogSlug, sizeSlugFromIdentifier } from "@/lib/seo/urls";
import { bikeDisplayName, bikeSizes } from "@/lib/seo/bike";
import { clampText } from "@/lib/seo/metadata";
import { withBrand } from "@/utils/productName";

export const revalidate = 21600;

const SITE_URL = siteConfig.url;

const inr = (amount) => `₹${Math.round(Number(amount)).toLocaleString("en-IN")}`;
const md = (text) => String(text || "").replace(/\s+/g, " ").replace(/[[\]]/g, (char) => `\\${char}`).trim();
const byText = (getText) => (a, b) => getText(a).localeCompare(getText(b), "en", { sensitivity: "base" });

function groupSizesByTyre(sizes) {
  const groups = new Map();
  for (const size of sizes) {
    const tyreSlug = size?.availableTyres?.identifier;
    const sizeSlug = sizeSlugFromIdentifier(size?.identifier, tyreSlug);
    const label = String(size?.size || "").trim();
    if (!tyreSlug || !sizeSlug || !/^\d/.test(label)) continue;
    if (!groups.has(tyreSlug)) groups.set(tyreSlug, []);
    groups.get(tyreSlug).push({ label, price: Number(size?.price) || 0 });
  }
  for (const list of groups.values()) list.sort(byText((item) => item.label));
  return groups;
}

export async function GET() {
  const { bikes, tyres, sizes, brands, blogs, compares, trendings, tubes, categories } = await loadCatalog();
  const sizesByTyre = groupSizesByTyre(sizes);
  const lines = [];
  const push = (...items) => lines.push(...items);

  push(
    `# ${siteConfig.name} – full catalogue`,
    "",
    "> Torque Block (torqueblock.com) is an Indian online store for motorcycle and superbike tyres and inner tubes, with tyre sizes listed for each motorcycle model and delivery across India.",
    "",
    `Generated on ${new Date().toISOString().slice(0, 10)}. Prices are in Indian rupees, include GST and can change; each product page shows the live price and stock. Summary with policies and contact details: ${SITE_URL}/llms.txt`,
    "",
  );

  if (categories.length > 0) {
    push("## Tyre categories (riding styles)", "");
    categories.forEach((cat) => {
      const about = clampText(cat.shortDescription || cat.description || "", 220);
      push(`- [${md(cat.name)}](${SITE_URL}/category/${cat.slug})${about ? `: ${md(about)}` : ""}`);
    });
    push("");
  }

  if (brands.length > 0) {
    push("## Tyre brands", "");
    [...brands].sort(byText((brand) => brand.name || "")).forEach((brand) => {
      const slug = brand.identifier || brand.name?.toLowerCase().replace(/\s+/g, "-");
      const styles = (brand.categories || []).map((cat) => cat?.name).filter(Boolean);
      push(`### ${md(brand.name)}`, `URL: ${SITE_URL}/brands/${slug}`);
      if (styles.length > 0) push(`Riding styles: ${styles.join(", ")}`);
      const about = clampText(brand.aiSummary || brand.shortDescription || brand.metaDescription || "", 420);
      if (about) push(md(about));
      push("");
    });
  }

  if (tyres.length > 0) {
    push("## Motorcycle tyres", "");
    const sortedTyres = [...tyres].sort(byText((tyre) => `${tyre.brand?.name || ""} ${tyre.productName || ""}`));
    sortedTyres.forEach((tyre) => {
      const brandName = tyre.brand?.name || "";
      const name = withBrand(brandName, tyre.productName || tyre.hero?.title || tyre.identifier);
      const sizeList = sizesByTyre.get(tyre.identifier) || [];
      const prices = sizeList.map((size) => size.price).filter((price) => price > 0);

      push(`### ${md(name)}`, `URL: ${SITE_URL}/tyres/${tyre.identifier}`);
      const facts = [
        brandName && `Brand: ${brandName}`,
        tyre.categoryId?.name && `Riding style: ${tyre.categoryId.name}`,
      ].filter(Boolean);
      if (facts.length > 0) push(facts.join(" | "));
      if (prices.length > 0) {
        const low = Math.min(...prices);
        const high = Math.max(...prices);
        push(`Price per tyre: ${low === high ? inr(low) : `${inr(low)} to ${inr(high)}`}`);
      }
      if (sizeList.length > 0) {
        push(`Sizes: ${sizeList.map((size) => (size.price > 0 ? `${size.label} (${inr(size.price)})` : size.label)).join("; ")}`);
      }
      const about = clampText(tyre.description || tyre.hero?.subtitle || "", 360);
      if (about) push(md(about));
      push("");
    });
  }

  if (bikes.length > 0) {
    push("## Tyre sizes by motorcycle", "");
    [...bikes].sort(byText(bikeDisplayName)).forEach((bike) => {
      const { front, rear } = bikeSizes(bike);
      const sizeText = [
        front.length ? `front ${front.join(" / ")}` : "",
        rear.length ? `rear ${rear.join(" / ")}` : "",
      ].filter(Boolean).join("; ");
      push(`- [${md(bikeDisplayName(bike))}](${SITE_URL}/motorcycles/${bike.identifier})${sizeText ? `: ${sizeText}` : ""}`);
    });
    push("");
  }

  if (tubes.length > 0) {
    push("## Motorcycle inner tubes", "");
    [...tubes].sort(byText((tube) => tube.name || "")).forEach((tube) => {
      const price = Number(tube.pricing?.sellingPrice) || 0;
      push(`- [${md(tube.name || tube.identifier)}](${SITE_URL}/tubes/${tube.identifier})${price > 0 ? `: ${inr(price)}` : ""}`);
    });
    push("");
  }

  if (compares.length > 0) {
    push("## Tyre comparisons", "");
    compares.forEach((comp) => {
      const first = comp.tyre1?.productName || comp.tyre1?.name;
      const second = comp.tyre2?.productName || comp.tyre2?.name;
      const label = first && second ? `${first} vs ${second}` : comp.identifier.replace(/-/g, " ");
      push(`- [${md(label)}](${SITE_URL}/compare/${comp.identifier})`);
    });
    push("");
  }

  if (trendings.length > 0) {
    push("## Tyre picks for specific motorcycles", "");
    trendings.forEach((trend) => {
      const about = clampText(trend.shortDescription || "", 220);
      push(`- [${md(trend.name || trend.slug)}](${SITE_URL}/trending/${trend.slug})${about ? `: ${md(about)}` : ""}`);
    });
    push("");
  }

  const guides = blogs
    .map((blog) => ({ title: blog.header || blog.metaTitle, slug: blogSlug(blog) }))
    .filter((blog) => blog.title && blog.slug);
  if (guides.length > 0) {
    push("## Guides and articles", "");
    guides.forEach((blog) => push(`- [${md(blog.title)}](${SITE_URL}/blogs/${blog.slug})`));
    push("");
  }

  push(
    "## Help and policies",
    "",
    `- [FAQ](${SITE_URL}/faq)`,
    `- [Shipping and delivery policy](${SITE_URL}/shipping-policy)`,
    `- [Returns and refund policy](${SITE_URL}/return-policy)`,
    `- [Refer & Earn](${SITE_URL}/refer-and-earn)`,
    `- [Contact](${SITE_URL}/contact): phone and WhatsApp ${siteConfig.phone}, email ${siteConfig.email}`,
    "",
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=21600",
    },
  });
}
