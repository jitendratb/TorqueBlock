import { siteConfig } from "@/config/site";
import { FREE_DELIVERY_FOR_ALL, TUBE_ONLY_DELIVERY_CHARGE, TYRE_DELIVERY_CHARGE } from "@/config/fees";
import { RETURN_POLICY_HREF, RETURN_WINDOW_DAYS } from "@/config/policies";

const dayRange = (minValue, maxValue) => ({
    "@type": "QuantitativeValue",
    minValue,
    maxValue,
    unitCode: "DAY",
});

export const returnPolicySchema = () => ({
    "@type": "MerchantReturnPolicy",
    applicableCountry: "IN",
    returnPolicyCountry: "IN",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: RETURN_WINDOW_DAYS,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
    merchantReturnLink: `${siteConfig.url}${RETURN_POLICY_HREF}`,
});

const shippingRate = (tubeOnly) => {
    if (FREE_DELIVERY_FOR_ALL) return 0;
    return tubeOnly ? TUBE_ONLY_DELIVERY_CHARGE : TYRE_DELIVERY_CHARGE;
};

export const shippingDetailsSchema = ({ tubeOnly = false } = {}) => ({
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: shippingRate(tubeOnly), currency: "INR" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
    deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: dayRange(1, 2),
        transitTime: dayRange(2, 10),
    },
});

export const offerPolicies = (options) => ({
    shippingDetails: shippingDetailsSchema(options),
    hasMerchantReturnPolicy: returnPolicySchema(),
});
