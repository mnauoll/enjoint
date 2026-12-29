import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { StylishScrollbarTrack } from "../ui/StylishScroll";
import { useStylishScroll } from "../ui/useStylishScroll";
import StampArtwork from "./StampArtwork";

export default function StampHistoryModal({
  isOpen,
  isOwnProfile = true,
  ownKey = "",
  receivedStamps = [],
  hasPersonalStamp = false,
  onClose,
  onOpenCreateStamp,
  onRemoveStamp,
  onGiverClick,
}) {
  const scroll = useStylishScroll({ watch: `${isOpen}-${receivedStamps.length}` });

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
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  const totalCount = receivedStamps.length;
  const countLabel = `${totalCount} positive ${totalCount === 1 ? "stamp" : "stamps"}`;

  return createPortal(
    <div
      aria-labelledby="stamp-history-title"
      aria-modal="true"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0F0F14]/55 p-4 backdrop-blur-[2px] dark:bg-black/72"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
      role="dialog"
    >
      <div className="flex max-h-[90vh] w-full max-w-[730px] flex-col rounded-[20px] border border-black/6 bg-white p-5 shadow-[0_24px_64px_rgba(0,0,0,0.22)] sm:p-6 dark:border-[#262535] dark:bg-[#12121A] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              className="font-rubik text-[20px] leading-[1.2] font-bold tracking-[-0.01em] text-[#18181B] sm:text-[22px] dark:text-[#F5F5F7]"
              id="stamp-history-title"
            >
              Good people leave a mark.
            </h2>
            <p className="mt-0.5 text-[11px] font-medium text-[#777777] dark:text-[#848699]">
              {countLabel}
            </p>
          </div>

          <button
            aria-label="Close stamp history"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] transition hover:bg-[#F7F7F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3D] dark:bg-[#1A1A24] dark:text-[#E5E7EB] dark:hover:bg-[#232230]"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
          </button>
        </div>

        <div className="relative mt-4 flex min-h-0 flex-1 flex-col">
          <div
            ref={scroll.setScrollerRef}
            onScroll={scroll.updateScrollState}
            className="no-scrollbar flex-1 overflow-y-auto pr-3"
          >
          {receivedStamps.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {receivedStamps.map((stamp) => {
                const attribution = `by @${stamp.giverHandle}`;
                const canRemoveThisStamp =
                  !isOwnProfile &&
                  Boolean(onRemoveStamp) &&
                  Boolean(ownKey) &&
                  stamp.giverKey === ownKey;
                return (
                  <li
                    className="relative flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-[#EFEFF4] bg-[#FAFAFC] px-3 py-4 text-center dark:border-[#322C42] dark:bg-[#1E1A2A]"
                    key={stamp.id}
                  >
                    {canRemoveThisStamp && (
                      <button
                        aria-label="Remove your stamp"
                        className="absolute top-2 right-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#6B7280] transition hover:border-[#E11D48]/35 hover:bg-[#FFF1F2] hover:text-[#BE123C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#3A344D] dark:bg-[#14121D] dark:text-[#9CA3AF] dark:hover:border-[#FB7185]/40 dark:hover:bg-[#2A131C] dark:hover:text-[#FDA4AF]"
                        onClick={onRemoveStamp}
                        title="Remove your stamp"
                        type="button"
                      >
                        <X aria-hidden="true" className="size-3" strokeWidth={2.3} />
                      </button>
                    )}
                    <StampArtwork design={stamp.design} size={86} />
                    {onGiverClick ? (
                      <button
                        className="mt-2.5 max-w-full cursor-pointer truncate text-[12px] font-bold text-[#18181B] transition hover:text-[#A12661] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:text-[#F5F5F7] dark:hover:text-[#F472B6]"
                        onClick={() => onGiverClick(stamp)}
                        title={`View ${stamp.giverUsername}'s profile`}
                        type="button"
                      >
                        {attribution}
                      </button>
                    ) : (
                      <span
                        className="mt-2.5 max-w-full truncate text-[12px] font-bold text-[#18181B] dark:text-[#F5F5F7]"
                        title={attribution}
                      >
                        {attribution}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-[#EFEFF4] bg-[#FAFAFC] px-5 py-8 text-center dark:border-[#322C42] dark:bg-[#1E1A2A]">
              <p className="text-[13px] font-semibold text-[#18181B] dark:text-[#F5F5F7]">
                No stamps received yet.
              </p>
              <p className="mt-1 text-[11px] text-[#777777] dark:text-[#848699]">
                {isOwnProfile
                  ? "When members leave you a positive stamp, it will appear right here."
                  : "Be the first to leave a stamp."}
              </p>
            </div>
          )}
          </div>
          <StylishScrollbarTrack
            scroll={scroll}
            className="absolute top-1 right-0.5 bottom-1"
          />
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#F5D0E6] bg-[#FFF5FA] px-[18px] py-[15px] sm:flex-row sm:items-center sm:justify-between dark:border-[#3E2C4D] dark:bg-[#241B2E]">
          <div className="min-w-0">
            <h3 className="font-rubik text-[15px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
              Make it personal.
            </h3>
            <p className="mt-0.5 text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
              Create a positive stamp that feels like you.
            </p>
          </div>

          <button
            className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-5 text-[11px] font-semibold text-[#1A1A1A] shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
            onClick={onOpenCreateStamp}
            type="button"
          >
            {hasPersonalStamp ? "Edit your stamp" : "+ Create custom stamp"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
