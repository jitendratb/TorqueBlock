import React from 'react';

export default function VideoDescription({ description, className = '' }) {
    if (!description) return null;
    return (
        <div className={`space-y-1.5 border-t border-white/10 pt-4 ${className}`}>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-300">About this video</h3>
            <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">{description}</p>
        </div>
    );
}
