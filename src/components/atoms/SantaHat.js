export default function SantaHat({ className = "" }) {
  return (
    <svg viewBox="0 0 64 52" aria-hidden="true" focusable="false" className={className}>
      <path d="M9 40 C 10 22, 20 7, 34 6 C 46 5, 55 13, 58 25 C 53 20, 47 19, 44 22 C 46 28, 49 33, 51 40 Z" fill="#DC2626" />
      <path d="M34 6 C 46 5, 55 13, 58 25 C 53 20, 47 19, 44 22 C 42 15, 38 9, 34 6 Z" fill="#B91C1C" />
      <path d="M17 36 C 18 25, 23 15, 30 10" fill="none" stroke="#F87171" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      <rect x="4" y="36" width="52" height="12" rx="6" fill="#F8FAFC" />
      <rect x="4" y="36" width="52" height="12" rx="6" fill="none" stroke="#CBD5E1" strokeWidth="1" />
      <circle cx="58" cy="27" r="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
    </svg>
  );
}
