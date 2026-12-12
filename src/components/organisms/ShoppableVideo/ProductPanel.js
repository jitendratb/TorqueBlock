'use client';

import React, { useCallback } from 'react';
import useCartStore from '@/stores/cartStore';
import { buildCartSelection, getAvailabilityLabel, getFamilyHref, getSizeHref, getSizeImage, getSizeImages, getSizePricing, getSizeTitle, isSizeBuyable, toImageUrls } from '@/utils/shoppableVideo';
import AvailableSizes from './AvailableSizes';
import BrandCategoryRow from './BrandCategoryRow';
import CompactProductCard from './CompactProductCard';
import FamilyPanel from './FamilyPanel';
import PairSelector from './PairSelector';
import PriceSummary from './PriceSummary';
import ProductActions from './ProductActions';
import SizeGallery from './SizeGallery';
import SpecChips from './SpecChips';
import StartingPrice from './StartingPrice';
import VideoDescription from './VideoDescription';

export default function ProductPanel({ video, sizes = [], families, selected, paired, onPair, compact = false, onClose }) {
    const addToCart = useCartStore((state) => state.addToCart);

    const handleAddToCart = useCallback(() => {
        if (!selected || !isSizeBuyable(selected)) return;
        const { front, rear, generic } = buildCartSelection([selected, paired]);
        onClose();
        addToCart(selected.availableTyres, front, rear, generic, true);
    }, [selected, paired, addToCart, onClose]);

    const handleAddSize = useCallback((size) => {
        if (!isSizeBuyable(size)) return;
        const { front, rear, generic } = buildCartSelection([size]);
        onClose();
        addToCart(size.availableTyres, front, rear, generic, true);
    }, [addToCart, onClose]);

    if (!selected) {
        if (!families.length) {
            return compact ? null : (
                <div className="space-y-2 p-5">
                    <h2 className="text-lg font-black text-white">{video.title}</h2>
                    {video.description && <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">{video.description}</p>}
                </div>
            );
        }
        if (compact) return <FamilyPanel families={families} compact onClose={onClose} />;
        return (
            <div className="custom-scroll h-full overflow-y-auto overscroll-contain">
                <FamilyPanel families={families} onClose={onClose} />
                <VideoDescription description={video.description} className="mx-5 pb-5" />
            </div>
        );
    }

    const tyre = selected.availableTyres;
    const familyMode = Boolean(video.sizesFromFamily);
    const familyImages = familyMode ? toImageUrls(tyre.productImages) : [];
    const sizePrices = sizes.map((size) => getSizePricing(size).sale).filter((price) => price > 0);
    const familyStartingPrice = familyMode
        ? (sizePrices.length ? Math.min(...sizePrices) : 0) || Number(families.find((family) => family._id === tyre._id)?.startingPrice) || 0
        : 0;
    const title = familyMode ? tyre.hero?.title || tyre.productName : getSizeTitle(selected);
    const href = familyMode ? getFamilyHref(tyre) : getSizeHref(selected);
    const buyable = isSizeBuyable(selected);
    const showAddToCart = video.addToCartStatus !== false;
    const showPair = !familyMode && showAddToCart && buyable;
    const sizeList = familyMode && (
        <AvailableSizes sizes={sizes} onAddToCart={showAddToCart ? handleAddSize : undefined} onClose={onClose} compact={compact} />
    );

    const actions = (
        <ProductActions
            href={href}
            showAddToCart={!familyMode && showAddToCart}
            buyable={buyable}
            availability={getAvailabilityLabel(selected.availability)}
            isSet={Boolean(paired)}
            onAddToCart={handleAddToCart}
            onClose={onClose}
            compact={compact}
        />
    );

    if (compact) {
        return (
            <CompactProductCard
                selected={selected}
                paired={paired}
                title={title}
                image={familyMode ? familyImages[0] || getSizeImage(selected) : getSizeImage(selected)}
                href={href}
                subtitle={familyMode ? `${sizes.length} ${sizes.length === 1 ? 'size' : 'sizes'} available` : undefined}
                fromPrice={familyMode ? familyStartingPrice : undefined}
                onClose={onClose}
            >
                {sizeList}
                {showPair && <PairSelector key={selected._id} selected={selected} paired={paired} onPair={onPair} onClose={onClose} compact />}
                {actions}
            </CompactProductCard>
        );
    }

    return (
        <div className="flex h-full min-h-0 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain mb-1">
                <SizeGallery key={familyMode ? tyre._id : selected._id} images={familyMode ? familyImages : getSizeImages(selected)} title={title || 'Tyre'} />

                <div className="space-y-2 px-4">
                    <div className="space-y-2">
                        <BrandCategoryRow brand={tyre.brand?.name} category={tyre.categoryId?.name} />
                        <h2 className="text-xl font-black leading-tight tracking-tight text-white">{title}</h2>
                        {!familyMode && <SpecChips size={selected} />}
                    </div>

                    {familyMode && !paired ? (
                        <StartingPrice price={familyStartingPrice} />
                    ) : (
                        <PriceSummary selected={selected} paired={paired} />
                    )}

                    {sizeList}

                    {showPair && <PairSelector key={selected._id} selected={selected} paired={paired} onPair={onPair} onClose={onClose} />}

                    <VideoDescription description={video.description} />
                </div>
            </div>

            <div className="shrink-0 border-t border-white/10 bg-white/10 p-4">{actions}</div>
        </div>
    );
}
