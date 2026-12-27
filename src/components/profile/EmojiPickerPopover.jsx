import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { EMOJI_CATEGORIES } from "../../data/emojiCatalog";
import { StylishScrollbarTrack } from "../ui/StylishScroll";
import { useStylishScroll } from "../ui/useStylishScroll";

export default function EmojiPickerPopover({ align = "left", onSelect }) {
  const [activeCategoryId, setActiveCategoryId] = useState(
    EMOJI_CATEGORIES[0].id,
  );
  const [query, setQuery] = useState("");

  const trimmedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery) return null;
    const seen = new Set();
    const matches = [];
    for (const category of EMOJI_CATEGORIES) {
      for (const [emoji, keywords] of category.emojis) {
        if (seen.has(emoji)) continue;
        if (
          emoji.includes(trimmedQuery) ||
          keywords.toLowerCase().includes(trimmedQuery) ||
          category.label.toLowerCase().includes(trimmedQuery)
        ) {
          seen.add(emoji);
          matches.push([emoji, keywords]);
        }
      }
    }
    return matches;
  }, [trimmedQuery]);

  const activeCategory =
    EMOJI_CATEGORIES.find((cat) => cat.id === activeCategoryId) ||
    EMOJI_CATEGORIES[0];

  const displayedEmojis = searchResults ?? activeCategory.emojis;
  const scroll = useStylishScroll({
    watch: `${activeCategoryId}-${trimmedQuery}-${displayedEmojis.length}`,
  });

  return (
    <div
      aria-label="Choose emoji to insert"
      className={`absolute bottom-full ${
        align === "right" ? "right-0" : "left-0"
      } z-30 mb-2 flex w-[288px] max-w-[calc(100vw-2.5rem)] flex-col rounded-2xl border border-[#F3DCE9] bg-white p-2.5 shadow-[0_14px_36px_rgba(0,0,0,0.16)] sm:w-[308px] dark:border-[#322C42] dark:bg-[#1A1925] dark:shadow-[0_16px_40px_rgba(0,0,0,0.58)]`}
      role="dialog"
    >
      {/* Search bar */}
      <div className="relative flex items-center">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 size-3.5 text-[#9CA3AF] dark:text-[#6E7085]"
        />
        <input
          aria-label="Search emojis"
          className="h-8 w-full rounded-xl border border-[#EFE3EA] bg-[#FFF7FB] pr-7 pl-8 text-[12px] text-[#18181B] outline-none transition focus:border-[#FF7FC0] placeholder:text-[#9CA3AF] dark:border-[#2E2A3D] dark:bg-[#13121B] dark:text-[#F3F4F6] dark:focus:border-[#6E2F54] dark:placeholder:text-[#6E7085]"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search emoji..."
          type="text"
          value={query}
        />
        {query && (
          <button
            aria-label="Clear emoji search"
            className="absolute right-1.5 flex size-5 cursor-pointer items-center justify-center rounded-full text-[#777777] hover:bg-black/5 hover:text-[#18181B] dark:text-[#848699] dark:hover:bg-white/10 dark:hover:text-[#F5F5F7]"
            onClick={() => setQuery("")}
            type="button"
          >
            <X aria-hidden="true" className="size-3" />
          </button>
        )}
      </div>

      {/* Category tabs */}
      {!searchResults && (
        <div
          aria-label="Emoji categories"
          className="mt-2 grid grid-cols-8 gap-0.5 border-b border-[#F3E8EE] pb-1.5 dark:border-[#2C283B]"
          role="tablist"
        >
          {EMOJI_CATEGORIES.map((category) => {
            const isSelected = category.id === activeCategory.id;
            return (
              <button
                aria-label={category.label}
                aria-selected={isSelected}
                className={`flex h-7 cursor-pointer items-center justify-center rounded-lg text-[15px] transition ${
                  isSelected
                    ? "bg-[#FCE7F3] ring-1 ring-[#F5B5D6] dark:bg-[#2A1526] dark:ring-[#6E2F54]"
                    : "opacity-75 hover:bg-[#FFF0F7] hover:opacity-100 dark:hover:bg-[#242031]"
                }`}
                key={category.id}
                onClick={() => setActiveCategoryId(category.id)}
                role="tab"
                title={category.label}
                type="button"
              >
                <span aria-hidden="true">{category.icon}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Section label */}
      <div className="mt-1.5 px-1 text-[10.5px] font-semibold tracking-[0.02em] text-[#777777] dark:text-[#848699]">
        {searchResults
          ? `Search results (${displayedEmojis.length})`
          : activeCategory.label}
      </div>

      {/* Scrollable emoji grid */}
      <div className="relative mt-1">
        <div
          ref={scroll.setScrollerRef}
          onScroll={scroll.updateScrollState}
          className="no-scrollbar max-h-[196px] overflow-y-auto pr-2.5"
        >
          {displayedEmojis.length > 0 ? (
            <div className="grid grid-cols-8 gap-0.5">
              {displayedEmojis.map(([emoji, keywords], index) => (
                <button
                  aria-label={`Insert ${emoji}`}
                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[18px] leading-none transition hover:scale-110 hover:bg-[#FFF0F7] focus-visible:outline-2 focus-visible:outline-[#FF7FC0] dark:hover:bg-[#2A1526]"
                  key={`${emoji}-${index}`}
                  onClick={() => onSelect?.(emoji)}
                  title={keywords.split(" ").slice(0, 2).join(" ")}
                  type="button"
                >
                  {emoji}
                </button>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-[12px] text-[#777777] dark:text-[#848699]">
              No matching emojis found.
            </p>
          )}
        </div>
        <StylishScrollbarTrack
          scroll={scroll}
          className="absolute top-1 right-0.5 bottom-1"
        />
      </div>
    </div>
  );
}
