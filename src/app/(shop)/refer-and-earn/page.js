import Breadcrumb from '@/components/atoms/BreadCrumb';
import FAQSection from '@/components/atoms/FAQSection';
import WebPageSchema from '@/components/seo/WebPageSchema';
import ReferEarnBanner from '../Components/ReferEarn/ReferEarnBanner';
import ReferralDashboard from '../Components/ReferEarn/ReferralDashboard';
import { REFERRAL_FAQS, REFER_EARN_HREF, REFERRAL_MAX_FRIEND_DISCOUNT, formatMoney } from '../Components/ReferEarn/referralUtils';
import { buildMetadata } from '@/lib/seo/metadata';

const TITLE = 'Refer & Earn';
const DESCRIPTION = 'Share your Torque Block referral code. Friends get up to ₹700 off tyres and tubes, and you earn ₹250 per tyre and ₹80 per tube.';

export const metadata = buildMetadata({
    title: `${TITLE} – Friends Get Up to ${formatMoney(REFERRAL_MAX_FRIEND_DISCOUNT)} Off`,
    description: DESCRIPTION,
    path: REFER_EARN_HREF,
    keywords: [
        'Torque Block referral code',
        'refer and earn tyres',
        'motorcycle tyre discount code',
        'bike tyre coupon code India',
        'motorcycle tyre offers India',
    ],
    imageAlt: 'Torque Block Refer & Earn',
});

export default function ReferAndEarnPage() {
    return (
        <>
            <WebPageSchema type="WebPage" title={TITLE} description={DESCRIPTION} url={REFER_EARN_HREF} />
            <Breadcrumb items={[{ label: TITLE, href: REFER_EARN_HREF }]} />
            <div className="my-2 space-y-4">
                <ReferralDashboard />

                <ReferEarnBanner headingAs="h1" showPageLink={false} />

                <section aria-label="Refer & Earn questions">
                    <FAQSection faqs={REFERRAL_FAQS} />
                </section>
            </div>
        </>
    );
}
