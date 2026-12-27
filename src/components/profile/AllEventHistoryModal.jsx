import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, Check, Clock, Sparkles, X } from "lucide-react";
import { StylishScrollbarTrack } from "../ui/StylishScroll";
import { useStylishScroll } from "../ui/useStylishScroll";
import {
  formatEventHistory,
  getEventHistoryModalTitle,
} from "./profileEventHistoryUtils";

export function EventHistoryThumbnail({
  alt,
  className = "size-[72px] rounded-2xl",
  iconSize = 22,
  photo,
  variant = "calendar",
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const showImage = Boolean(photo) && failedSrc !== photo;

  if (showImage) {
    return (
      <div className={`shrink-0 overflow-hidden bg-[#F7E7EF] dark:bg-[#241E33] ${className}`}>
        <img
          alt={alt}
          className="size-full object-cover"
          loading="lazy"
          onError={() => setFailedSrc(photo)}
          src={photo}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-[#F5CFE2] bg-[linear-gradient(135deg,#FFD6EA_0%,#FFE5D1_100%)] text-[#A12661] dark:border-[#3D3154] dark:bg-[linear-gradient(135deg,#351E3C_0%,#2B2240_100%)] dark:text-[#F472B6] ${className}`}
    >
      {variant === "sparkles" ? (
        <Sparkles size={iconSize} strokeWidth={1.9} />
      ) : (
        <CalendarDays size={iconSize} strokeWidth={1.9} />
      )}
    </div>
  );
}

export default function AllEventHistoryModal({
  events = [],
  isOpen = false,
  isOwnProfile = false,
  onClose,
  username = "",
}) {
  const titleId = useId();
  const subtitleId = useId();
  const dialogRef = useRef(null);
  const scroll = useStylishScroll({ watch: `${isOpen}-${events?.length}` });

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  const adaptedEvents =
    Array.isArray(events) &&
    events.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.hostLabel === "string" &&
        typeof item.roleLabel === "string",
    )
      ? events
      : formatEventHistory(events, { memberUsername: username });

  const modalTitle = getEventHistoryModalTitle({ isOwnProfile, username });

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[rgba(15,15,20,0.55)] p-4 backdrop-blur-[2px] sm:p-6 dark:bg-[rgba(0,0,0,0.72)]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div
        aria-describedby={subtitleId}
        aria-labelledby={titleId}
        aria-modal="true"
        className="flex max-h-[86vh] w-full max-w-[784px] flex-col rounded-[20px] border border-black/[0.06] bg-white p-5 text-[#18181B] shadow-[0_24px_64px_rgba(0,0,0,0.22)] outline-none sm:p-6 dark:border-[#262535] dark:bg-[#12121A] dark:text-[#F5F5F7] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              className="font-rubik text-[20px] leading-[1.2] font-bold tracking-[-0.02em] text-[#18181B] sm:text-[22px] dark:text-[#F5F5F7]"
              id={titleId}
            >
              {modalTitle}
            </h2>
            <p
              className="mt-1 text-[12px] leading-[1.45] text-[#6B7280] dark:text-[#9A9BB0]"
              id={subtitleId}
            >
              Every good connection starts with showing up.
            </p>
          </div>

          <button
            aria-label="Close event history"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] transition hover:border-[#D1D5DB] hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3D] dark:bg-[#1A1A24] dark:text-[#E5E7EB] dark:hover:border-[#3F3D54] dark:hover:bg-[#232231]"
            onClick={() => onClose?.()}
            type="button"
          >
            <X aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
          </button>
        </header>

        {adaptedEvents.length > 0 ? (
          <div className="relative mt-4 flex min-h-0 flex-1 flex-col">
            <ul
              ref={scroll.setScrollerRef}
              onScroll={scroll.updateScrollState}
              aria-label="Completed events"
              className="no-scrollbar flex-1 space-y-3.5 overflow-y-auto pr-3 sm:space-y-4"
            >
            {adaptedEvents.map((event) => {
              const displayDate = event.formattedLongDate || event.formattedDate;
              const metaLine = displayDate
                ? `${event.hostLabel} · ${displayDate}`
                : event.hostLabel;

              return (
                <li
                  className="flex flex-col gap-3 rounded-xl border border-[#F5DCEB] bg-[#FFF6FB] p-3.5 sm:flex-row sm:items-center sm:gap-4 dark:border-[#372E4A] dark:bg-[#231D30]"
                  key={event.id}
                >
                  <EventHistoryThumbnail
                    alt={event.title}
                    className="h-[68px] w-[76px] rounded-xl"
                    iconSize={20}
                    photo={event.photo}
                    variant={event.roleLabel === "Created" ? "sparkles" : "calendar"}
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-rubik text-[14px] leading-[1.3] font-bold text-[#18181B] sm:text-[15px] dark:text-[#F5F5F7]">
                      {event.title}
                    </h3>
                    <p className="mt-1 truncate text-[11px] font-medium text-[#6B7280] dark:text-[#B4B4C2]">
                      {metaLine}
                    </p>
                  </div>

                  {event.statusLabel === "Joined" ? (
                    <span className="inline-flex h-[30px] shrink-0 items-center gap-1 self-start rounded-full border border-[#F3C6DE] bg-[#FDF2F8] px-3 text-[11px] font-semibold text-[#A12661] sm:self-center dark:border-[#6E2F54] dark:bg-[#2A1526] dark:text-[#F472B6]">
                      <Clock aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.5} />
                      <span>Joined</span>
                    </span>
                  ) : (
                    <span className="inline-flex h-[30px] shrink-0 items-center gap-1 self-start rounded-full border border-[#E5E7EB] bg-white px-3 text-[11px] font-semibold text-[#1F2937] sm:self-center dark:border-[#302C40] dark:bg-[#12101A] dark:text-[#F3F4F6]">
                      <Check aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.5} />
                      <span>Completed</span>
                    </span>
                  )}
                </li>
              );
            })}
            </ul>
            <StylishScrollbarTrack
              scroll={scroll}
              className="absolute top-1 right-0.5 bottom-1"
            />
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-[#F5DCEB] bg-[#FFF6FB] px-5 py-8 text-center dark:border-[#372E4A] dark:bg-[#231D30]">
            <p className="text-[13px] font-semibold text-[#18181B] dark:text-[#F5F5F7]">
              No completed events yet
            </p>
            <p className="mt-1 text-[11px] text-[#6B7280] dark:text-[#B4B4C2]">
              {isOwnProfile
                ? "Events you join or host will appear here."
                : "Completed events will appear here once they wrap up."}
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
