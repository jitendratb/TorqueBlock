import Link from "next/link";
import { MdAssignmentReturn } from "react-icons/md";
import { RETURN_POLICY_HREF, RETURN_WINDOW_DAYS } from "@/config/policies";

export default function ReturnPolicyLine({ className = "" }) {
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <MdAssignmentReturn className="shrink-0 text-orange-400 text-base drop-shadow-[0_0_6px_rgba(249,115,22,0.6)]" aria-hidden="true" />
            <p className="min-w-0 flex-1 leading-snug md:truncate text-[11px] md:text-xs font-medium text-zinc-400">
                <span className="font-black uppercase tracking-wider text-orange-400">
                    {RETURN_WINDOW_DAYS}-Day Returns
                </span>
                {" "}
                if unused and unmounted
            </p>
            <Link
                href={RETURN_POLICY_HREF}
                className="shrink-0 text-[10px] md:text-[11px] font-black uppercase tracking-wider text-orange-400 hover:text-orange-300 underline decoration-orange-400/40 transition-colors"
            >
                Policy
            </Link>
        </div>
    );
}
