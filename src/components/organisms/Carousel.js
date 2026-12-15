'use client';
import { useEffect, useRef, useState, useCallback, } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export default function Carousel({ items = [], renderItem, autoPlay = false, interval = 4000, itemWidth = 280, gap = 16, showArrows = true, showDots = false, onReachEnd, endThreshold = 80, className = "", children, arrowSize = 20, leftArrowClassName = "-left-4 p-2", rightArrowClassName = "-right-4 p-2", activeIndex, autoScroll = false, paused = false }) {
    const containerRef = useRef(null);
    const trackRef = useRef(null);
    const timerRef = useRef(null);
    const tickingRef = useRef(false);
    const endReachedRef = useRef(false);
    const [isEnd, setIsEnd] = useState(false);
    const [current, setCurrent] = useState(0);
    const [itemsPerView, setItemsPerView] = useState(1);

    const total = items.length;
    const autoScrollSpeed = autoScroll === true ? 30 : Number(autoScroll) || 0;
    const computeItemsPerView = useCallback(() => {
        if (!containerRef.current) return 1;
        const width = containerRef.current.clientWidth;

        let actualItemWidth = typeof itemWidth === 'number' ? itemWidth : 280;
        if (trackRef.current && trackRef.current.firstElementChild) {
            actualItemWidth = trackRef.current.firstElementChild.clientWidth || actualItemWidth;
        }

        return Math.max(
            1,
            Math.floor((width + gap) / (actualItemWidth + gap))
        );
    }, [itemWidth, gap]);

    const checkScrollEnd = useCallback(() => {
        if (!trackRef.current) return;
        const el = trackRef.current;
        setIsEnd(el.scrollWidth - el.clientWidth <= 2);
    }, []);

    useEffect(() => {
        if (!containerRef.current) return;

        const observer = new ResizeObserver(() => {
            setItemsPerView(computeItemsPerView());
            checkScrollEnd();
        });

        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, [computeItemsPerView, checkScrollEnd]);

    useEffect(() => {
        checkScrollEnd();
    }, [items.length, itemsPerView, checkScrollEnd]);

    const maxIndex = Math.max(total - itemsPerView, 0);

    const scrollToIndex = useCallback(
        (index) => {
            if (!trackRef.current) return;

            let actualItemWidth = typeof itemWidth === 'number' ? itemWidth : 280;
            if (trackRef.current.firstElementChild) {
                actualItemWidth = trackRef.current.firstElementChild.clientWidth || actualItemWidth;
            }

            const bounded = Math.min(Math.max(index, 0), maxIndex);

            trackRef.current.scrollTo({
                left: bounded * (actualItemWidth + gap),
                behavior: "smooth",
            });
        },
        [maxIndex, itemWidth, gap]
    );

    const onScroll = () => {
        if (!trackRef.current || tickingRef.current) return;

        tickingRef.current = true;

        requestAnimationFrame(() => {
            const el = trackRef.current;
            const { scrollLeft, scrollWidth, clientWidth } = el;

            let actualItemWidth = typeof itemWidth === 'number' ? itemWidth : 280;
            if (trackRef.current.firstElementChild) {
                actualItemWidth = trackRef.current.firstElementChild.clientWidth || actualItemWidth;
            }

            const index = Math.round(
                scrollLeft / (actualItemWidth + gap)
            );

            setCurrent(Math.min(Math.max(index, 0), maxIndex));
            setIsEnd(scrollLeft + clientWidth >= scrollWidth - 2);
            /* End detection */
            if (
                onReachEnd &&
                scrollLeft + clientWidth >= scrollWidth - endThreshold
            ) {
                if (!endReachedRef.current) {
                    endReachedRef.current = true;
                    onReachEnd();
                }
            } else {
                endReachedRef.current = false;
            }

            tickingRef.current = false;
        });
    };

    useEffect(() => {
        if (!autoPlay || total <= itemsPerView) return;

        timerRef.current = setInterval(() => {
            setCurrent((prev) => {
                const next = prev >= maxIndex ? 0 : prev + 1;
                scrollToIndex(next);
                return next;
            });
        }, interval);

        return () => clearInterval(timerRef.current);
    }, [
        autoPlay,
        interval,
        total,
        itemsPerView,
        maxIndex,
        scrollToIndex,
    ]);

    useEffect(() => {
        const box = containerRef.current;
        const el = trackRef.current;
        if (!autoScrollSpeed || paused || !box || !el) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        let frame = 0;
        let last = 0;
        let pos = el.scrollLeft;
        let holdUntil = 0;
        let endSince = 0;
        let rewindUntil = 0;
        let hovering = window.matchMedia('(hover: hover)').matches && box.matches(':hover');
        let focused = false;

        const step = (now) => {
            frame = requestAnimationFrame(step);
            const dt = Math.min(now - last, 50);
            last = now;
            const actual = el.scrollLeft;
            if (Math.abs(actual - pos) > 2) {
                pos = actual;
                if (!rewindUntil) holdUntil = Math.max(holdUntil, now + 2500);
            }
            if (rewindUntil) {
                if (actual > 1 && now < rewindUntil) return;
                rewindUntil = 0;
            }
            if (hovering || focused || now < holdUntil) return;
            const max = el.scrollWidth - el.clientWidth;
            if (max <= 1) return;
            if (pos >= max - 1) {
                endSince ||= now;
                if (now - endSince < 2000) return;
                endSince = 0;
                rewindUntil = now + 3000;
                el.scrollTo({ left: 0, behavior: "smooth" });
                return;
            }
            endSince = 0;
            pos = Math.min(pos + (autoScrollSpeed * dt) / 1000, max);
            el.scrollLeft = pos;
        };

        const start = () => {
            if (frame) return;
            last = performance.now();
            holdUntil = Math.max(holdUntil, last + 1000);
            frame = requestAnimationFrame(step);
        };
        const stop = () => {
            cancelAnimationFrame(frame);
            frame = 0;
        };

        const onEnter = () => {
            hovering = true;
            rewindUntil = 0;
        };
        const onLeave = (e) => {
            hovering = false;
            holdUntil = Math.max(holdUntil, performance.now() + (e.pointerType === "mouse" ? 600 : 2500));
        };
        const onFocusIn = (e) => {
            focused = e.target.matches(":focus-visible");
        };
        const onFocusOut = () => {
            focused = false;
        };

        const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
        io.observe(box);
        box.addEventListener("pointerenter", onEnter);
        box.addEventListener("pointerleave", onLeave);
        box.addEventListener("focusin", onFocusIn);
        box.addEventListener("focusout", onFocusOut);

        return () => {
            stop();
            io.disconnect();
            box.removeEventListener("pointerenter", onEnter);
            box.removeEventListener("pointerleave", onLeave);
            box.removeEventListener("focusin", onFocusIn);
            box.removeEventListener("focusout", onFocusOut);
        };
    }, [autoScrollSpeed, paused]);

    useEffect(() => {
        if (activeIndex !== undefined && activeIndex >= 0 && activeIndex <= maxIndex) {
            scrollToIndex(activeIndex);
        }
    }, [activeIndex, scrollToIndex, maxIndex]);

    const hasLeft = current > 0;
    const hasRight = !isEnd && total > itemsPerView;

    if (!items.length || !renderItem) return null;

    return (
        <div
            ref={containerRef}
            className={`relative w-full ${className}`}
        >
            <div className=" w-full overflow-hidden">
                <div
                    ref={trackRef}
                    onScroll={onScroll}
                    className={`flex overflow-x-auto scrollbar-hide ${autoScrollSpeed ? "" : "scroll-smooth snap-x snap-mandatory"}`}
                    style={{ gap }}
                >
                    {items.map((item, i) => (
                        <div
                            key={i}
                            className={`flex shrink-0 snap-start ${typeof itemWidth === 'string' ? itemWidth : ''}`}
                            style={typeof itemWidth === 'number' ? { width: itemWidth } : {}}
                        >
                            {renderItem(item, i)}
                        </div>
                    ))}
                    {children}
                </div>
            </div>

            {/* Left */}
            {showArrows && hasLeft && (
                <button
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        scrollToIndex(current - 1);
                    }}
                    aria-label="Previous slide"
                    className={`absolute top-1/2 -translate-y-1/2 z-20 rounded-full border border-gray-300 bg-white/40 backdrop-blur-sm hover:bg-orange-500 text-white transition-all duration-300 shadow-xl ${leftArrowClassName}`}
                >
                    <FiChevronLeft size={arrowSize} />
                </button>
            )}

            {showArrows && hasRight && items.length > 1 && (
                <button
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        scrollToIndex(current + 1);
                    }}
                    aria-label="Next slide"
                    className={`absolute top-1/2 -translate-y-1/2 z-20 rounded-full border border-gray-300 bg-white/40 backdrop-blur-sm hover:bg-orange-500 text-white transition-all duration-300 shadow-xl ${rightArrowClassName}`}
                >
                    <FiChevronRight size={arrowSize} />
                </button>
            )}

            {showDots && maxIndex > 0 && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2">
                    {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                        <button
                            key={i}
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                scrollToIndex(i);
                            }}
                            aria-label={`Go to slide ${i + 1}`}
                            className={`h-2 rounded-full transition-all ${current === i
                                ? "bg-orange-500 w-4"
                                : "bg-zinc-600 w-2"
                                }`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}