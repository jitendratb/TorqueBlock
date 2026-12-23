'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IoSearchSharp, IoClose, IoArrowForward } from 'react-icons/io5';
import useSearchStore from '@/stores/searchStore';
import Link from 'next/link';
import HighlightedText from '@/components/atoms/HighlightedText';
import Frost from '@/components/atoms/Frost';
import { buildDropdownRows } from '@/utils/searchDropdown';
import { buildCompletionCandidates, pickCompletion } from '@/utils/inlineCompletion';

const PLACEHOLDERS = [
  'Search "Royal Enfield Hunter 350"...',
  'Search "TVS Apache RTR 310"...',
  'Search tyre size "110/70-17"...',
  'Search "140/70 R17 Rear"...',
  'Search "Pirelli Diablo Rosso IV"...',
  'Search "Michelin Road 6"...',
  'Search "17 Inch Inner Tube"...',
  'Search "Heavy Duty Tube"...',
  'Search "Apollo Alpha H1"...',
  'Search "CEAT Zoom Cruz"...',
  "Search by brand or tyre model...",
  "Find front & rear tyre sets...",
  "Compare motorcycle tyres...",
];

const getRoute = (type, identifier, item) => {
    const id = identifier || item?.query || item?.label;
    const lowerType = type?.toLowerCase() || '';
    switch (lowerType) {
        case 'tyre sizes':
            return `/tyres/${item?.availableTyres?.identifier || 'size'}/${item?.size?.toLowerCase().replace(/[\s/]/g, '-')}`;
        case 'tyre':
            return `/tyres/${id}`;
        case 'bike':
            return `/motorcycles/${id}`;
        case 'trending':
            return `/trending/${id}`;
        case 'comparison':
            return `/compare/${id}`;
        case 'blogs':
            return `/blogs/${id}`;
        case 'tube':
        case 'tubes':
            return `/tubes/${id}`;
        default:
            return `/search?q=${encodeURIComponent(id)}`;
    }
};

function SearchBar({
    placeholder = "Search for",
    searchItems = [],
    onSearch,
    className = "",
    maxWidth = "320px",
    minWidth = "auto",
    showSuggestions = true,
    ...props
}) {
    const router = useRouter();
    const inputRef = useRef(null);
    const searchBarRef = useRef(null);
    const suggestionsContainerRef = useRef(null);
    const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
    
    const [placeholderText, setPlaceholderText] = useState(PLACEHOLDERS[0]);
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const [charIndex, setCharIndex] = useState(PLACEHOLDERS[0].length);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [caretAtEnd, setCaretAtEnd] = useState(true);
    const [dismissedFor, setDismissedFor] = useState('');

    const {
        searchInput,
        setSearchInput,
        showSuggestions: storeShowSuggestions,
        setShowSuggestions,
        activeIndex,
        setActiveIndex,
        loading,
        error,
        autocomplete,
        getSuggestions,
        clearSearch
    } = useSearchStore();

    useEffect(() => {
        if (isFocused || searchInput.length > 0) return;

        const currentPlaceholder = PLACEHOLDERS[placeholderIndex];
        let typingSpeed = isDeleting ? 30 : 60;

        if (!isDeleting && charIndex === currentPlaceholder.length) {
            const timeout = setTimeout(() => setIsDeleting(true), 2500);
            return () => clearTimeout(timeout);
        } else if (isDeleting && charIndex === 0) {
            setIsDeleting(false);
            setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDERS.length);
            return;
        }

        const timeout = setTimeout(() => {
            setPlaceholderText(currentPlaceholder.substring(0, charIndex + (isDeleting ? -1 : 1)));
            setCharIndex((prev) => prev + (isDeleting ? -1 : 1));
        }, typingSpeed);

        return () => clearTimeout(timeout);
    }, [charIndex, isDeleting, placeholderIndex, isFocused, searchInput.length]);

    useEffect(() => {
        function handleClickOutside(event) {
            if (event.target.closest('.search-container-ignore-outside')) {
                return;
            }
            if (searchBarRef.current && !searchBarRef.current.contains(event.target)) {
                if (!document.contains(event.target)) return;
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [setShowSuggestions]);

    useEffect(() => {
        setSelectedSuggestionIndex(-1);
    }, [searchInput]);

    useEffect(() => {
        if (selectedSuggestionIndex >= 0 && suggestionsContainerRef.current) {
            const container = suggestionsContainerRef.current;
            const selectedElement = container.children[selectedSuggestionIndex];
            if (selectedElement) {
                selectedElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                });
            }
        }
    }, [selectedSuggestionIndex]);

    useEffect(() => {
        if (searchItems.length > 0) {
            const interval = setInterval(() => {
                setActiveIndex((activeIndex + 1) % searchItems.length);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [searchItems.length, activeIndex, setActiveIndex]);

    useEffect(() => {
        const handleShortcut = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                inputRef.current?.focus();
            }
            if (e.key === '/' && document.activeElement !== inputRef.current) {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleShortcut);
        return () => window.removeEventListener('keydown', handleShortcut);
    }, []);

    const allResults = getSuggestions();
    const results = !loading && !error ? allResults : [];
    const suggestions = buildDropdownRows({ autocomplete, results, getResultHref: getRoute });
    const completion = isFocused && caretAtEnd && dismissedFor !== searchInput && selectedSuggestionIndex < 0
        ? pickCompletion(searchInput, buildCompletionCandidates({ autocomplete, results: allResults }))
        : null;

    const handleSearchSubmit = (query) => {
        if (!query.trim()) return;
        setShowSuggestions(false);
        if (onSearch) {
            onSearch(query);
        } else {
            router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        }
    };

    const acceptCompletion = (e) => {
        e?.preventDefault();
        if (!completion) return;
        setSearchInput(completion.full);
        setShowSuggestions(true);
        setCaretAtEnd(true);
        inputRef.current?.focus();
    };

    const handleKeyDown = (e) => {
        if (e.nativeEvent.isComposing) return;

        if (completion && !e.shiftKey && (e.key === 'Tab' || e.key === 'ArrowRight')) {
            acceptCompletion(e);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (storeShowSuggestions && suggestions.length > 0) {
                setSelectedSuggestionIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (storeShowSuggestions && suggestions.length > 0) {
                setSelectedSuggestionIndex(prev => (prev > 0 ? prev - 1 : prev));
            }
        } else if (e.key === 'Escape') {
            setShowSuggestions(false);
            setDismissedFor(searchInput);
            setSelectedSuggestionIndex(-1);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (storeShowSuggestions && selectedSuggestionIndex >= 0 && selectedSuggestionIndex < suggestions.length) {
                const item = suggestions[selectedSuggestionIndex];
                router.push(item.href);
                setShowSuggestions(false);
                setSearchInput("");
                setSelectedSuggestionIndex(-1);
            } else if (searchInput.trim()) {
                handleSearchSubmit(searchInput);
            }
        }
    };

    return (
        <div ref={searchBarRef} className={`relative w-full search-container-ignore-outside ${className}`} style={{ maxWidth }} {...props}>
            <div
                className="relative flex items-center w-full bg-white/10 border border-white/30 rounded-full px-2 lg:px-4 py-2 transition-all duration-300 hover:bg-white/20 hover:border-gray-300 hover:shadow-sm focus-within:bg-white/20 focus-within:border-oragnge-500 focus-within:ring-2 focus-within:ring-orange-500/20 focus-within:shadow-md cursor-text"
                onClick={() => inputRef.current?.focus()}
            >
                <Frost size="btn" />
                <IoSearchSharp className="text-white text-lg md:text-xl mr-1 md:mr-3 flex-shrink-0" />
                <div className="relative flex-1 min-h-[1rem] md:min-h-[1.6rem] flex items-center min-w-0">
                    <input
                        ref={inputRef}
                        type="text"
                        value={searchInput}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        aria-autocomplete="inline"
                        onChange={(e) => {
                            setSearchInput(e.target.value);
                            setCaretAtEnd(e.target.selectionStart === e.target.value.length);
                        }}
                        onSelect={(e) => setCaretAtEnd(e.target.selectionStart === e.target.value.length && e.target.selectionEnd === e.target.value.length)}
                        onKeyDown={handleKeyDown}
                        placeholder={placeholderText}
                        onFocus={() => {
                            setIsFocused(true);
                            searchInput.trim() && showSuggestions && setShowSuggestions(true);
                        }}
                        onBlur={() => setIsFocused(false)}
                        className="w-full bg-transparent text-white text-xs md:text-sm pointer-coarse:text-base/5 outline-none z-10 pl-0 truncate"
                        aria-label="Search"
                    />
                    {completion && (
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 flex items-center overflow-hidden whitespace-pre text-xs md:text-sm pointer-coarse:text-base/5 font-normal">
                            <span className="invisible">{searchInput}</span>
                            <span onMouseDown={acceptCompletion} className="pointer-events-auto cursor-pointer text-white/40">{completion.ghost}</span>
                            <span onMouseDown={acceptCompletion} className="pointer-events-auto ml-2 shrink-0 cursor-pointer rounded-md border border-white/30 bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase leading-none tracking-wider text-white/70 pointer-coarse:px-2 pointer-coarse:py-1.5">
                                <span className="hidden pointer-fine:inline">Tab</span>
                                <span className="flex items-center pointer-fine:hidden">
                                    <IoArrowForward size={14} />
                                </span>
                            </span>
                        </div>
                    )}
                </div>
                {searchInput.length > 0 && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            clearSearch();
                            inputRef.current?.focus();
                        }}
                        className="p-1 text-zinc-400 hover:text-white transition-colors cursor-pointer rounded-full hover:bg-white/10 shrink-0 ml-1 z-20"
                        aria-label="Clear search input"
                    >
                        <IoClose className="text-base md:text-lg" />
                    </button>
                )}
            </div>

            {showSuggestions && storeShowSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-1 w-full min-w-[200px] md:min-w-full rounded-2xl border border-slate-200/70 bg-white shadow-xl ring-1 ring-black/5 z-50 overflow-hidden">
                    <div ref={suggestionsContainerRef} className="p-1 max-h-60 overflow-y-auto custom-scroll custom-scroll-visible">
                  
                        {suggestions.map((item, index) => {
                            return (
                                <Link
                                    href={item.href}
                                    key={item.key}
                                    prefetch={item.source === 'completion' ? false : undefined}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => { 
                                        setShowSuggestions(false); 
                                        setSearchInput(""); 
                                    }}
                                    className={`w-full text-left transition px-3 py-2 rounded-xl flex items-center justify-between gap-2 cursor-pointer ${selectedSuggestionIndex === index ? 'bg-blue-100/80' : 'hover:bg-blue-50/70'}`}
                                >
                                    <span className="font-semibold text-slate-800 truncate text-[10px] md:text-xs">
                                        <HighlightedText text={item.label} query={searchInput} highlightClassName="text-orange-600" />
                                    </span>
                                    <span className="rounded-full bg-black/5 text-slate-600 px-2.5 py-0.5 text-[8px] font-bold uppercase tracking-wider">
                                        {item.badge}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export default SearchBar;