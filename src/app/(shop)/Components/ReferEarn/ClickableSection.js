'use client';

import { useRouter } from 'next/navigation';

const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="button"], [role="dialog"]';

export default function ClickableSection({ href, className = '', children }) {
    const router = useRouter();

    const handleClick = (event) => {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.target.closest(INTERACTIVE)) return;
        if (window.getSelection()?.toString()) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey) {
            window.open(href, '_blank', 'noopener');
            return;
        }
        router.push(href);
    };

    return (
        <div onClick={handleClick} onMouseEnter={() => router.prefetch(href)} className={`cursor-pointer ${className}`}>
            {children}
        </div>
    );
}
