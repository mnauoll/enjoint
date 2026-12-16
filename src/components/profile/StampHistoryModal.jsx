import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import StampArtwork from "./StampArtwork";

export default function StampHistoryModal({
  isOpen,
  isOwnProfile = true,
  receivedStamps = [],
  hasPersonalStamp = false,
  onClose,
  onOpenCreateStamp,
  onGiverClick,
}) {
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
      <div className="flex max-h-[90vh] w-full max-w-[912px] flex-col rounded-3xl border border-black/6 bg-white p-6 shadow-[0_24px_64px_rgba(0,0,0,0.22)] sm:p-8 dark:border-[#262535] dark:bg-[#12121A] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              className="font-rubik text-[24px] leading-[1.2] font-bold tracking-[-0.01em] text-[#18181B] sm:text-[28px] dark:text-[#F5F5F7]"
              id="stamp-history-title"
            >
              Good people leave a mark.
            </h2>
            <p className="mt-1 text-[13px] font-medium text-[#777777] dark:text-[#848699]">
              {countLabel}
            </p>
          </div>

          <button
            aria-label="Close stamp history"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] transition hover:bg-[#F7F7F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3D] dark:bg-[#1A1A24] dark:text-[#E5E7EB] dark:hover:bg-[#232230]"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" className="size-4" strokeWidth={2.2} />
          </button>
        </div>

        <div className="mt-6 flex-1 overflow-y-auto pr-1">
          {receivedStamps.length > 0 ? (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {receivedStamps.map((stamp) => {
                const attribution = `by @${stamp.giverHandle}`;
                return (
                  <li
                    className="flex min-h-[176px] flex-col items-center justify-center rounded-2xl border border-[#EFEFF4] bg-[#FAFAFC] px-4 py-5 text-center dark:border-[#322C42] dark:bg-[#1E1A2A]"
                    key={stamp.id}
                  >
                    <StampArtwork design={stamp.design} size={108} />
                    {onGiverClick ? (
                      <button
                        className="mt-3 max-w-full cursor-pointer truncate text-[14px] font-bold text-[#18181B] transition hover:text-[#A12661] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:text-[#F5F5F7] dark:hover:text-[#F472B6]"
                        onClick={() => onGiverClick(stamp)}
                        title={`View ${stamp.giverUsername}'s profile`}
                        type="button"
                      >
                        {attribution}
                      </button>
                    ) : (
                      <span
                        className="mt-3 max-w-full truncate text-[14px] font-bold text-[#18181B] dark:text-[#F5F5F7]"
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
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#EFEFF4] bg-[#FAFAFC] px-6 py-10 text-center dark:border-[#322C42] dark:bg-[#1E1A2A]">
              <p className="text-[15px] font-semibold text-[#18181B] dark:text-[#F5F5F7]">
                No stamps received yet.
              </p>
              <p className="mt-1 text-[13px] text-[#777777] dark:text-[#848699]">
                {isOwnProfile
                  ? "When members leave you a positive stamp, it will appear right here."
                  : "Be the first to leave a stamp."}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#F5D0E6] bg-[#FFF5FA] px-[22px] py-[19px] sm:flex-row sm:items-center sm:justify-between dark:border-[#3E2C4D] dark:bg-[#241B2E]">
          <div className="min-w-0">
            <h3 className="font-rubik text-[18px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
              Make it personal.
            </h3>
            <p className="mt-0.5 text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">
              Create a positive stamp that feels like you.
            </p>
          </div>

          <button
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-6 text-[13px] font-semibold text-[#1A1A1A] shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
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
