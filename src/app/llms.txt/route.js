import { siteConfig } from "@/config/site";
import { FREE_DELIVERY_FOR_ALL, TUBE_ONLY_DELIVERY_CHARGE, TYRE_DELIVERY_CHARGE, WAIVED_FEES } from "@/config/fees";
import { REFERRAL_MAX_EARNING, REFERRAL_MAX_FRIEND_DISCOUNT, REFERRAL_MIN_ORDER_VALUE, REFERRAL_SMALL_ORDER_REWARD, REFERRAL_TUBE_REWARD } from "@/app/(shop)/Components/ReferEarn/referralUtils";
import { RETURN_WINDOW_DAYS } from "@/config/policies";
import brandServiceInstance from "@/services/brandService";
import categoryServiceInstance from "@/services/categoryService";

export const revalidate = 86400;

const SITE_URL = siteConfig.url;
const FALLBACK_BRANDS = ["Pirelli", "Michelin", "Metzeler", "Bridgestone", "Apollo", "CEAT", "MRF", "Maxxis", "Vredestein", "Eurogrip", "Reise", "Avon", "Ralco"];
const FALLBACK_CATEGORIES = ["Super Sport", "Sport Touring", "Dual Sport", "Off-Roading", "Cruiser", "Racing Slicks"];

const inr = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

async function names(load, fallback) {
  try {
    const list = await load();
    const values = (Array.isArray(list) ? list : []).filter((item) => item?.isActive !== false).map((item) => item?.name).filter(Boolean);
    return values.length > 0 ? values : fallback;
  } catch {
    return fallback;
  }
}

export async function GET() {
  const [brands, categories] = await Promise.all([
    names(() => brandServiceInstance.getBrands({ isActive: true }), FALLBACK_BRANDS),
    names(() => categoryServiceInstance.getCategory(), FALLBACK_CATEGORIES),
  ]);

  const [hq, ...otherHubs] = siteConfig.locations;
  const hubs = [hq, ...otherHubs].map((hub) => `${hub.name}: ${hub.streetAddress}, ${hub.locality}, ${hub.region} ${hub.postalCode}`);
  const waived = WAIVED_FEES.map((fee) => `${fee.label} (${inr(fee.amount)})`).join(", ");

  const content = `# Torque Block

> Torque Block (torqueblock.com) is an Indian online store for motorcycle and superbike tyres and inner tubes. Riders search by bike model or tyre size, see the front and rear sizes that fit, compare tyres and buy online with delivery across India. Based in Bengaluru, with hubs in Bengaluru and New Delhi.

## Key facts

- Sells: motorcycle tyres (${categories.join(", ")}) and motorcycle inner tubes.
- Brands: ${brands.join(", ")}.
- Prices are in Indian rupees (INR) and include GST.
- Shipping fee: ${FREE_DELIVERY_FOR_ALL ? "free delivery on every order across India." : `${inr(TYRE_DELIVERY_CHARGE)} for orders with a tyre, ${inr(TUBE_ONLY_DELIVERY_CHARGE)} for orders with only tubes. Free with a friend's referral code or an eligible coupon.`}
- Waived fees: ${waived}.
- Dispatch: most orders within 24 to 48 business hours. Delivery: 2 to 4 business days to metro cities, 4 to 7 to Tier 2 and Tier 3 locations, 7 to 10 to remote areas.
- Returns: ${RETURN_WINDOW_DAYS}-day return window, requested within ${RETURN_WINDOW_DAYS} days of delivery; the tyre must be unused, unmounted and in its original packaging. Approved refunds take 5 to 7 business days.
- Warranty: manufacturing defects, decided by the manufacturer after inspection. Punctures, road hazards, wrong fitment, accidents and racing use are not covered.
- Refer & Earn: friends get ${inr(REFERRAL_MAX_FRIEND_DISCOUNT)} off orders of ${inr(REFERRAL_MIN_ORDER_VALUE)} or more (${inr(REFERRAL_SMALL_ORDER_REWARD)} off smaller orders, ${inr(REFERRAL_TUBE_REWARD)} off tubes); the referrer gets the same amount, added to their wallet on delivery and withdrawable to UPI.
- Contact: phone and WhatsApp ${siteConfig.phone}, email ${siteConfig.email}.
${hubs.map((hub) => `- ${hub}`).join("\n")}

## Shop

- [All motorcycle tyres](${SITE_URL}/tyres): every tyre, grouped by riding style
- [Tyres by riding style](${SITE_URL}/category): ${categories.join(", ")}
- [Tyre sizes by motorcycle](${SITE_URL}/motorcycles): front and rear tyre sizes and compatible tyres for each bike model
- [Tyre brands](${SITE_URL}/brands): ${brands.join(", ")}
- [Inner tubes](${SITE_URL}/tubes): motorcycle inner tubes by tyre size
- [Compare tyres](${SITE_URL}/compare): head-to-head comparisons of grip, mileage, handling, sizes and price
- [Trending picks](${SITE_URL}/trending): popular tyre choices for specific motorcycles

## Guides and help

- [Blog](${SITE_URL}/blogs): fitment guides, tyre reviews and comparisons
- [FAQ](${SITE_URL}/faq): ordering, fees, delivery, stock status, returns and Refer & Earn
- [Refer & Earn](${SITE_URL}/refer-and-earn): referral rewards
- [Contact](${SITE_URL}/contact): WhatsApp, phone and email
- [About](${SITE_URL}/about)

## Policies

- [Shipping and delivery policy](${SITE_URL}/shipping-policy)
- [Returns and refund policy](${SITE_URL}/return-policy)
- [Terms and conditions](${SITE_URL}/terms)
- [Privacy policy](${SITE_URL}/privacy-policy)

## URL patterns

- Tyre: ${SITE_URL}/tyres/{tyre-slug}, for example ${SITE_URL}/tyres/apollo-alpha-h1
- Tyre in one size: ${SITE_URL}/tyres/{tyre-slug}/{size-slug}
- Tyres for a motorcycle: ${SITE_URL}/motorcycles/{bike-slug}, for example ${SITE_URL}/motorcycles/ktm-rc-200
- Brand: ${SITE_URL}/brands/{brand-slug}
- Comparison: ${SITE_URL}/compare/{tyre-a}-vs-{tyre-b}
- Search: ${SITE_URL}/search?q={bike, size or tyre name}

## Optional

- [Full catalogue](${SITE_URL}/llms-full.txt): every tyre with sizes and prices, motorcycle fitments, comparisons and guides in one plain-text file
- [Sitemap](${SITE_URL}/sitemap.xml)
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
