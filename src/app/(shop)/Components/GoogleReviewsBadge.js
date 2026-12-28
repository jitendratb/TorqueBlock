"use client";

import { useEffect, useState } from "react";
import { FaStar } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { RATING, REVIEWS } from "@/app/(home)/component/socialProof";

let statsPromise = null;
const loadStats = () => {
    statsPromise ??= fetch("/api/trustindex")
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);
    return statsPromise;
};

export default function GoogleReviewsBadge({ className = "" }) {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        let active = true;
        loadStats().then((data) => {
            if (active) setStats({ rating: data?.rating || RATING, reviews: data?.reviews || REVIEWS });
        });
        return () => { active = false; };
    }, []);

    return (
        <p className={`flex h-5 items-center gap-1.5 text-xs md:text-sm font-semibold text-zinc-400 transition-opacity duration-300 ${stats ? "opacity-100" : "opacity-0"} ${className}`}>
            <FcGoogle className="shrink-0 text-sm md:text-base" aria-hidden="true" />
            <span className="flex items-center gap-0.5 text-orange-400" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => <FaStar key={i} className="text-[11px] md:text-xs" />)}
            </span>
            {stats && (
                <span>
                    <span className="font-black text-white">{stats.rating}</span> from{" "}
                    <span className="font-bold text-zinc-200">{stats.reviews}</span> Google reviews
                </span>
            )}
        </p>
    );
}
