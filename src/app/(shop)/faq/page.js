import Link from 'next/link';
import { FaEnvelope, FaPhoneAlt, FaWhatsapp } from 'react-icons/fa';
import { FiArrowRight, FiPlus } from 'react-icons/fi';
import Breadcrumb from '@/components/atoms/BreadCrumb';
import FAQSchema from '@/components/seo/FAQSchema';
import WebPageSchema from '@/components/seo/WebPageSchema';
import { buildMetadata } from '@/lib/seo/metadata';
import { FREE_DELIVERY_FOR_ALL, TUBE_ONLY_DELIVERY_CHARGE, TYRE_DELIVERY_CHARGE, WAIVED_FEES } from '@/config/fees';
import { formatPrice } from '@/utils/formatPrice';
import { RETURN_WINDOW_DAYS } from '@/config/policies';

const TITLE = 'Frequently Asked Questions';
const DESCRIPTION = 'Answers about ordering, fees, delivery charges, shipping times, stock status, returns and Refer & Earn at Torque Block.';
const FAQ_HREF = '/faq';

const waivedFeeList = new Intl.ListFormat('en-IN', { type: 'conjunction' })
    .format(WAIVED_FEES.map(({ label, amount }) => `${label} (${formatPrice(amount)})`));

const FAQ_GROUPS = [
    {
        id: 'orders',
        title: 'Orders & Payment',
        policy: { label: 'Terms & Conditions', href: '/terms' },
        faqs: [
            {
                question: 'How do I order tyres on Torque Block?',
                answer: 'Search for your motorcycle or tyre size, pick the tyre, choose front, rear or both, and add it to your cart. Then go to checkout, enter your delivery details and pay.',
            },
            {
                question: 'Are your prices inclusive of GST?',
                answer: 'Yes. The price on every product page includes all taxes.',
            },
            {
                question: 'How can I pay?',
                answer: 'You pay at checkout through our secure payment partners. Torque Block never stores your card number, CVV or banking passwords.',
            },
            {
                question: 'Can I cancel my order?',
                answer: 'Yes, until the order is dispatched. Once dispatch has started it can no longer be cancelled, so message us on WhatsApp or call us as soon as you can.',
            },
        ],
    },
    {
        id: 'fees',
        title: 'Fees & Delivery Charges',
        faqs: [
            {
                question: 'Do you charge any extra fees?',
                answer: `No. We waive the ${waivedFeeList}, so you pay ${formatPrice(0)} for ${WAIVED_FEES.length > 1 ? 'them' : 'it'}. ${FREE_DELIVERY_FOR_ALL ? 'Delivery is free too.' : 'The only extra charge is the shipping fee.'}`,
            },
            {
                question: 'How much is the shipping fee?',
                answer: FREE_DELIVERY_FOR_ALL
                    ? 'Nothing. Delivery is free on every order, anywhere in India.'
                    : `The shipping fee is ${formatPrice(TYRE_DELIVERY_CHARGE)} for orders with a tyre and ${formatPrice(TUBE_ONLY_DELIVERY_CHARGE)} for orders with only tubes. It is free when you apply a friend's referral code or an eligible coupon at checkout.`,
            },
        ],
    },
    {
        id: 'shipping',
        title: 'Shipping & Delivery',
        policy: { label: 'Shipping Policy', href: '/shipping-policy' },
        faqs: [
            {
                question: 'When will my order be dispatched?',
                answer: 'Most orders are dispatched within 24 to 48 business hours. Orders placed after 2:00 PM on Saturdays, Sundays or public holidays are processed on the next working day.',
            },
            {
                question: 'How long does delivery take?',
                answer: 'Metro cities take 2 to 4 business days, Tier 2 and Tier 3 locations 4 to 7, and remote areas 7 to 10. Every product page shows the expected date for your pincode.',
            },
            {
                question: 'How do I track my order?',
                answer: 'We send tracking details by SMS, email or WhatsApp once your order is dispatched. You can also see your orders on the My Orders page after logging in.',
            },
            {
                question: 'What if my package arrives damaged?',
                answer: 'Check the package at delivery and refuse it if it is badly damaged or tampered with. Take photos or a video before opening it, and tell us within 24 hours of delivery.',
            },
        ],
    },
    {
        id: 'stock',
        title: 'Stock & Availability',
        faqs: [
            {
                question: 'What does "Limited Stock" mean?',
                answer: 'Only a few units of that size are left. You can order it like any in-stock tyre and it ships on the normal timeline, but it may sell out soon.',
            },
            {
                question: 'What does "Available To Order" mean?',
                answer: 'That size is not in stock right now. Tap Notify Me and we will let you know when it is back.',
            },
            {
                question: 'What does "Pre Order" mean?',
                answer: 'You can order now and we ship when the stock arrives. Imported tyres, racing compounds and rare sizes can take longer, and we tell you the expected timeline before confirming your order.',
            },
            {
                question: 'How do I find the right tyre size for my bike?',
                answer: 'Search for your motorcycle and we show the sizes that fit it. You can also read the size printed on the sidewall of your current tyre, for example 120/70 ZR17. If you are unsure, send us your bike model on WhatsApp.',
            },
        ],
    },
    {
        id: 'returns',
        title: 'Returns & Warranty',
        policy: { label: 'Return Policy', href: '/return-policy' },
        faqs: [
            {
                question: 'Can I return a tyre?',
                answer: `Raise a return request within ${RETURN_WINDOW_DAYS} days of delivery. The tyre must be unused, unmounted and in its original packaging with all labels intact. Every return is inspected, and reverse shipping or restocking charges may apply.`,
            },
            {
                question: 'When will I get my refund?',
                answer: 'We inspect the tyre once we receive it, usually within 48 business hours. Approved refunds go back to your original payment method in 5 to 7 business days.',
            },
            {
                question: 'Do tyres come with a warranty?',
                answer: 'Yes, for manufacturing defects. It does not cover punctures, road hazards, wrong fitment, accidents or racing use. The manufacturer decides warranty claims after inspection.',
            },
        ],
    },
    {
        id: 'referral',
        title: 'Refer & Earn',
        policy: { label: 'Refer & Earn', href: '/refer-and-earn' },
        faqs: [
            {
                question: 'How does Refer & Earn work?',
                answer: 'Log in to get your own referral code and share it with friends. They get a discount on their order, and you earn a reward for every tyre and tube they buy.',
            },
        ],
    },
];

const CONTACTS = [
    { icon: FaWhatsapp, label: 'WhatsApp', value: 'Chat with us', href: 'https://wa.me/916366625625?text=Hi%20Torque%20Block', external: true, tone: 'text-green-400' },
    { icon: FaPhoneAlt, label: 'Call', value: '+91 6366 625 625', href: 'tel:+916366625625', tone: 'text-orange-400' },
    { icon: FaEnvelope, label: 'Email', value: 'ops@torqueblock.com', href: 'mailto:ops@torqueblock.com', tone: 'text-orange-400' },
];

export const metadata = buildMetadata({
    title: 'FAQs: Orders, Delivery Charges & Returns',
    description: DESCRIPTION,
    path: FAQ_HREF,
    keywords: [
        'Torque Block FAQ',
        'motorcycle tyre delivery charges',
        'motorcycle tyre delivery time India',
        'motorcycle tyre return policy',
        'how to find my bike tyre size',
        'are tyre prices inclusive of GST',
        'tyre warranty India',
        'Torque Block Refer and Earn',
    ],
    imageAlt: 'Torque Block frequently asked questions',
});

export default function FAQPage() {
    return (
        <>
            <WebPageSchema type="WebPage" title={TITLE} description={DESCRIPTION} url={FAQ_HREF} />
            <FAQSchema faqs={FAQ_GROUPS.flatMap((group) => group.faqs)} />
            <Breadcrumb items={[{ label: 'FAQ', href: FAQ_HREF }]} />

            <div className="mx-auto w-full max-w-4xl pb-12 text-white">
                <header className="my-8 lg:my-12 flex flex-col items-center text-center">
                    <span className="mb-2 text-[10px] font-black uppercase tracking-[0.5em] text-orange-500">
                        Help Centre
                    </span>
                    <h1 className="text-3xl lg:text-5xl font-black uppercase tracking-tighter">
                        Frequently Asked <span className="text-orange-500">Questions</span>
                    </h1>
                    <div className="mt-4 h-1 w-20 rounded-full bg-orange-500" />
                    <p className="mt-4 max-w-xl text-sm text-zinc-400">
                        Quick answers about orders, fees, delivery, stock and returns.
                    </p>
                </header>

                <nav aria-label="FAQ topics" className="mb-8 flex flex-wrap justify-center gap-2">
                    {FAQ_GROUPS.map((group) => (
                        <a
                            key={group.id}
                            href={`#${group.id}`}
                            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-zinc-300 transition-colors hover:border-orange-500/40 hover:text-orange-400"
                        >
                            {group.title}
                        </a>
                    ))}
                </nav>

                <div className="space-y-10">
                    {FAQ_GROUPS.map((group) => (
                        <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="scroll-mt-28">
                            <div className="mb-3 flex items-end justify-between gap-3 border-b border-white/10 pb-2">
                                <h2 id={`${group.id}-title`} className="text-sm md:text-base font-black uppercase tracking-[0.2em]">
                                    {group.title}
                                </h2>
                                {group.policy && (
                                    <Link
                                        href={group.policy.href}
                                        className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-orange-400 transition-colors hover:text-orange-300"
                                    >
                                        {group.policy.label}
                                        <FiArrowRight aria-hidden="true" />
                                    </Link>
                                )}
                            </div>

                            <div className="space-y-3">
                                {group.faqs.map((faq) => (
                                    <details
                                        key={faq.question}
                                        className="group rounded-xl border border-white/20 bg-white/10 transition-colors open:border-orange-500/30"
                                    >
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-3 md:p-4 text-left text-sm md:text-base font-bold [&::-webkit-details-marker]:hidden">
                                            <span>{faq.question}</span>
                                            <FiPlus aria-hidden="true" className="shrink-0 text-lg text-orange-500 transition-transform duration-300 group-open:rotate-45" />
                                        </summary>
                                        <p className="border-t border-white/5 p-3 md:p-4 text-sm leading-relaxed text-zinc-400">
                                            {faq.answer}
                                        </p>
                                    </details>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>

                <section
                    aria-labelledby="faq-contact-title"
                    className="mt-12 rounded-2xl border border-orange-500/30 bg-gradient-to-br from-orange-500/10 to-transparent p-5 md:p-6"
                >
                    <h2 id="faq-contact-title" className="text-lg md:text-xl font-black">
                        Still have a question?
                    </h2>
                    <p className="mt-1 text-sm text-zinc-400">
                        Talk to a tyre specialist, Monday to Saturday, 10:00 AM to 7:00 PM IST.
                    </p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-3">
                        {CONTACTS.map(({ icon: Icon, label, value, href, external, tone }) => (
                            <a
                                key={label}
                                href={href}
                                {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                                className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 transition-colors hover:border-orange-500/40"
                            >
                                <Icon aria-hidden="true" className={`shrink-0 text-lg ${tone}`} />
                                <span className="min-w-0">
                                    <span className="block text-[10px] font-black uppercase tracking-widest text-zinc-500">{label}</span>
                                    <span className="block truncate text-sm font-semibold text-zinc-200">{value}</span>
                                </span>
                            </a>
                        ))}
                    </div>
                </section>
            </div>
        </>
    );
}
