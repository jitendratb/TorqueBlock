import Breadcrumb from '@/components/atoms/BreadCrumb';
import FAQSection from '@/components/atoms/FAQSection';
import WebPageSchema from '@/components/seo/WebPageSchema';
import ReferEarnBanner from '../Components/ReferEarn/ReferEarnBanner';
import ReferralDashboard from '../Components/ReferEarn/ReferralDashboard';
import { REFERRAL_FAQS, REFER_EARN_HREF } from '../Components/ReferEarn/referralUtils';

const TITLE = 'Refer & Earn';
const DESCRIPTION = 'Share your Torque Block referral code with fellow riders. They save on premium motorcycle tyres, and you earn wallet rewards on every delivered order.';

export const metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: {
        canonical: REFER_EARN_HREF,
    },
    openGraph: {
        title: `${TITLE} | Torque Block`,
        description: DESCRIPTION,
        url: REFER_EARN_HREF,
        siteName: 'Torque Block',
        images: [{ url: '/main.jpg', width: 1200, height: 630 }],
        type: 'website',
    },
};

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
