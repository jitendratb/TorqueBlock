import WalkInCheckoutClient from './WalkInCheckoutClient';

export const metadata = {
    title: 'Complete Your Payment | TorqueBlock',
    robots: { index: false, follow: false },
};

export default async function WalkInCheckoutPage({ params }) {
    const { token } = await params;
    return <WalkInCheckoutClient token={token} />;
}
