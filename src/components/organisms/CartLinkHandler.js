"use client";

import { useEffect, useRef } from 'react';
import tyresService from '@/services/tyresService';
import TubesService from '@/services/TubesService';
import useCartStore from '@/stores/cartStore';
import { useToast } from '@/context/ToastContext';
import { buildCartSelection, isSizeBuyable } from '@/utils/shoppableVideo';

const tubePrice = (tube) => tube?.startingPrice || tube?.pricing?.sellingPrice || tube?.pricing?.mrp || 0;

export default function CartLinkHandler() {
    const toast = useToast();
    const handled = useRef(false);

    useEffect(() => {
        if (handled.current) return;
        handled.current = true;

        const url = new URL(window.location.href);
        if (!url.searchParams.has('cart') && !url.searchParams.has('tubes')) return;
        const idsFrom = (param) => [...new Set((url.searchParams.get(param) || '').split(',').map((id) => id.trim()).filter((id) => /^[a-f\d]{24}$/i.test(id)))].slice(0, 4);
        const sizeIds = idsFrom('cart');
        const tubeIds = idsFrom('tubes');
        url.searchParams.delete('cart');
        url.searchParams.delete('tubes');
        window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
        if (!sizeIds.length && !tubeIds.length) return;

        (async () => {
            const [sizes, tubes] = await Promise.all([
                Promise.all(sizeIds.map((id) => tyresService.getTyreBySize(id))),
                Promise.all(tubeIds.map((id) => TubesService.getTubeById(id).then((res) => res?.data))),
            ]);
            const { cart, addToCart, setSliderOpen } = useCartStore.getState();
            const inCart = new Set(cart.flatMap((item) => [item.selectedFront?._id, item.selectedRear?._id, item.selectedGeneric?._id]).filter(Boolean).map(String));
            const usableSizes = sizes.filter((size) => size?._id && size.availableTyres?._id && isSizeBuyable(size));
            const usableTubes = tubes.filter((tube) => tube?._id && tubePrice(tube) > 0 && !['out_of_stock', 'backorder'].includes(tube.availability));

            for (const size of usableSizes.filter((size) => !inCart.has(String(size._id)))) {
                const { front, rear, generic } = buildCartSelection([size]);
                await addToCart(size.availableTyres, front, rear, generic, true);
            }

            for (const tube of usableTubes.filter((tube) => !inCart.has(String(tube._id)))) {
                const productName = tube.name || tube.productName || tube.hero?.title || 'Motorcycle Tube';
                await addToCart(
                    { ...tube, type: 'Tube', tubeId: tube._id, productName },
                    null,
                    null,
                    {
                        _id: tube._id,
                        tubeId: tube._id,
                        size: tube.size || (tube.wheelSize ? `Rim ${tube.wheelSize}` : 'Standard'),
                        price: tubePrice(tube),
                        sku: tube.sku || '',
                        type: 'Tube',
                        productName,
                    },
                    true
                );
            }

            if (usableSizes.length || usableTubes.length) setSliderOpen(true);
            if (usableSizes.length + usableTubes.length < sizeIds.length + tubeIds.length) {
                toast.error('Some items from this link are out of stock right now');
            }
        })();
    }, [toast]);

    return null;
}
