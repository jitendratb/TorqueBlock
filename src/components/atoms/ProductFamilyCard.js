'use client';

import React, { useState, useMemo, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import Image from "@/components/molecules/CustomImage";
import { useRouter } from "next/navigation";
import { FaChevronLeft, FaChevronRight, FaArrowRight } from 'react-icons/fa';
import { PiEyeBold } from 'react-icons/pi';
import { getCategoryPreset } from '@/app/(home)/component/performanceBrandPresets';
import useSwipe from '@/hooks/useSwipe';

const TyreSizesModal = dynamic(() => import('@/components/molecules/TyreSizesModal'), { ssr: false });

const priceFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

const ProductCard = ({ tyre, className = "" }) => {
    const router = useRouter();
    const [currentImg, setCurrentImg] = useState(0);
    const [seenImgs, setSeenImgs] = useState(() => new Set([0]));
    const [sizesOpen, setSizesOpen] = useState(false);
    const sizeCount = Array.isArray(tyre?.sizesIds) ? tyre.sizesIds.length : 0;

    const openSizes = useCallback((e) => {
        e.stopPropagation();
        setSizesOpen(true);
    }, []);

    const closeSizes = useCallback(() => setSizesOpen(false), []);

    const { title, categoryName, brandName, images, displayPrice } = useMemo(() => {
        const title = tyre?.productName || "Tyre";
        const categoryName = tyre?.categoryId?.name || "Premium Tyre";
        const brandName = tyre?.brand?.name;
        
        const images = tyre?.productImages?.length > 0 
            ? tyre.productImages 
            : (tyre?.hero?.heroImage ? [tyre.hero.heroImage] : []);
            
        const displayPrice = tyre?.startingPrice != null 
            ? priceFormatter.format(tyre.startingPrice) 
            : 'N/A';

        return { title, categoryName, brandName, images, displayPrice };
    }, [tyre]);

    const { Icon: CategoryIcon, label: categoryLabel } = getCategoryPreset(categoryName);

    const lastSwipeRef = useRef(0);

    const handleCardClick = useCallback(() => {
        if (Date.now() - lastSwipeRef.current < 500) return;
        if (tyre?.identifier) {
            router.push(`/tyres/${tyre.identifier}`);
        }
    }, [router, tyre?.identifier]);

    const handleKeyDown = useCallback((e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCardClick();
        }
    }, [handleCardClick]);

    const showImage = useCallback((index) => {
        setCurrentImg(index);
        setSeenImgs((prev) => (prev.has(index) ? prev : new Set(prev).add(index)));
    }, []);

    const nextImage = useCallback((e) => {
        e.stopPropagation();
        if (images.length > 0) {
            showImage((currentImg + 1) % images.length);
        }
    }, [images.length, currentImg, showImage]);

    const prevImage = useCallback((e) => {
        e.stopPropagation();
        if (images.length > 0) {
            showImage((currentImg - 1 + images.length) % images.length);
        }
    }, [images.length, currentImg, showImage]);

    const swipeTo = (delta) => {
        if (images.length < 2) return;
        lastSwipeRef.current = Date.now();
        showImage((currentImg + delta + images.length) % images.length);
    };

    const swipe = useSwipe({ onNext: () => swipeTo(1), onPrev: () => swipeTo(-1), minX: 35, minY: Infinity });

    const preloadNeighbours = () => {
        if (images.length < 2) return;
        const next = (currentImg + 1) % images.length;
        const prev = (currentImg - 1 + images.length) % images.length;
        setSeenImgs((seen) => (seen.has(next) && seen.has(prev) ? seen : new Set(seen).add(next).add(prev)));
    };

    return (
        <div
            onClick={handleCardClick}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            className={`group mt-1 cursor-pointer relative flex flex-col w-full bg-white/20 hover:bg-white/10 [.light-mode_&]:bg-white/20  [.light-mode_&]:backdrop-blur-3xl hover:bg-white/10 [.light-mode_&]:hover:bg-zinc-950/20 backdrop-blur-md border border-white/5 [.light-mode_&]:border-white/30 hover:border-orange-500/30 [.light-mode_&]:hover:border-orange-400/50 rounded-3xl overflow-hidden transition-all duration-500 hover:shadow-[0_0_30px_rgba(249,115,22,0.15)] [.light-mode_&]:shadow-[0_2px_15px_rgba(0,0,0,0.04)] [.light-mode_&]:hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:-translate-y-1 ${className}`}
        >
            <div
                onTouchStart={(e) => { preloadNeighbours(); swipe.onTouchStart(e); }}
                onTouchEnd={swipe.onTouchEnd}
                onMouseEnter={preloadNeighbours}
                className={`relative w-full h-[200px] flex items-center justify-center p-4 transition-colors duration-500 ${images.length > 1 ? "touch-pan-y" : ""}`}
            >
                {images.length > 0 ? (
                    <div className="absolute inset-0 overflow-hidden">
                        <div
                            className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                            style={{ transform: `translateX(-${currentImg * 100}%)` }}
                        >
                            {images.map((img, index) => (
                                <div key={index} aria-hidden={index !== currentImg} className="relative h-full w-full shrink-0 p-4">
                                    {seenImgs.has(index) && (
                                        <Image
                                            src={img}
                                            alt={`${title} - Image ${index + 1}`}
                                            fill
                                            sizes="(max-width: 768px) 280px, 300px"
                                            imageClassName="object-contain group-hover:scale-110 transition-transform duration-700"
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-800/20 [.light-mode_&]:bg-zinc-200/50 rounded-xl">
                        <span className="text-zinc-500 text-xs font-medium">No image</span>
                    </div>
                )}

                {images.length > 1 && (
                    <>
                        <span aria-hidden="true" className="absolute left-1/2 bottom-2 z-20 flex -translate-x-1/2 items-center gap-1">
                            {images.map((_, index) => (
                                <span key={index} className={`h-1.5 rounded-full transition-all duration-300 ${index === currentImg ? "w-4 bg-orange-500" : "w-1.5 bg-white/40"}`} />
                            ))}
                        </span>
                        <button 
                            onClick={prevImage} 
                            aria-label="Previous image"
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 text-white opacity-0 group-hover:opacity-100 hover:bg-orange-500 focus:opacity-100 transition-all duration-300 z-20"
                        >
                            <FaChevronLeft className="text-xs" />
                        </button>
                        <button 
                            onClick={nextImage} 
                            aria-label="Next image"
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 text-white opacity-0 group-hover:opacity-100 hover:bg-orange-500 focus:opacity-100 transition-all duration-300 z-20" 
                        >
                            <FaChevronRight className="text-xs" />
                        </button>
                    </>
                )}

                {tyre?.identifier && (
                    <button
                        type="button"
                        onClick={openSizes}
                        onKeyDown={(e) => e.stopPropagation()}
                        aria-haspopup="dialog"
                        className="group/sizes absolute bottom-2 left-1/2 z-20 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-white/20 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-white shadow-lg backdrop-blur-2xl transition-[opacity,translate,background-color] duration-300 hover:bg-orange-500 hover:ring-orange-500 focus-visible:opacity-100 focus-visible:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 pointer-fine:translate-y-2 pointer-fine:opacity-0 pointer-fine:group-hover:translate-y-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-visible:translate-y-0 pointer-fine:group-focus-visible:opacity-100 motion-reduce:transition-none"
                    >
                        <PiEyeBold aria-hidden="true" className="text-sm text-orange-500 transition-colors group-hover/sizes:text-white" />
                        {sizeCount > 1 ? `View ${sizeCount} sizes` : 'View sizes'}
                    </button>
                )}
            </div>

            <div className="flex flex-col p-4 gap-2 flex-1 justify-between relative">
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-zinc-400 [.light-mode_&]:text-zinc-500 uppercase tracking-widest">
                            <CategoryIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                            {categoryLabel}
                        </span>
                        {brandName && (
                            <span className="text-[10px] font-bold border border-orange-500 px-2 py-1 rounded-lg text-orange-500 [.light-mode_&]:text-zinc-400 uppercase tracking-wider">
                                {brandName}
                            </span>
                        )}
                    </div>

                    <h3 className="text-lg md:text-xl font-black text-white tracking-tight line-clamp-1 [.light-mode_&]:text-zinc-800 transition-colors duration-500 leading-tight">
                        {title}
                    </h3>
                </div>

                <div className="flex items-end justify-between gap-3 pt-2 border-t border-white/10 [.light-mode_&]:border-zinc-200 transition-colors duration-500">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-zinc-400 [.light-mode_&]:text-zinc-500 font-bold uppercase tracking-widest mb-0.5">
                            Starts At
                        </span>
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl md:text-2xl font-black text-white [.light-mode_&]:text-zinc-900 tracking-tight">
                                {displayPrice}
                            </span>
                        </div>
                    </div>

                    <div
                        aria-hidden="true"
                        className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider justify-center w-auto h-9 px-4 rounded-lg bg-transparent [.light-mode_&]:bg-zinc-100 text-orange-500 [.light-mode_&]:text-zinc-800 border border-orange-500 [.light-mode_&]:border-zinc-200 group-hover:bg-orange-500 group-hover:border-orange-500 group-hover:text-white transition-all duration-300"
                    >
                        Explore
                        <FaArrowRight className="text-[10px] group-hover:translate-x-1 transition-transform duration-300" />
                    </div>
                </div>
            </div>

            {sizesOpen && <TyreSizesModal family={tyre} image={images[0]} onClose={closeSizes} />}
        </div>
    );
};

export default React.memo(ProductCard);
