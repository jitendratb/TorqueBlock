'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import WithdrawModal from './WithdrawModal';

export default function WithdrawButton({ referral }) {
    const [session, setSession] = useState(0);
    const [isOpen, setIsOpen] = useState(false);

    const open = () => {
        setSession((count) => count + 1);
        setIsOpen(true);
    };

    return (
        <>
            <button
                type="button"
                aria-haspopup="dialog"
                onClick={open}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-orange-500/40 bg-orange-500/15 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-orange-300 transition-colors hover:bg-orange-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            >
                Withdraw
                <FiArrowUpRight aria-hidden="true" className="hidden sm:block" />
            </button>
            {session > 0 && createPortal(
                <WithdrawModal key={session} isOpen={isOpen} onClose={() => setIsOpen(false)} referral={referral} />,
                document.body
            )}
        </>
    );
}
