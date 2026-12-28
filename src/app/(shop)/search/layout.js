import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
  title: 'Search Motorcycle Tyres',
  description: 'Search motorcycle tyres by bike model, tyre size or brand at Torque Block.',
  path: '/search',
  noIndex: true,
});

export default function SearchLayout({ children }) {
  return <>{children}</>;
}
