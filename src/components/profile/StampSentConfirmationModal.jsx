import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import StampArtwork from "./StampArtwork";

export default function StampSentConfirmationModal({
  isOpen,
  stamp = null,
  recipientUsername = "",
  onClose,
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

  const safeRecipient =
    (typeof recipientUsername === "string" && recipientUsername.trim()) ||
    "this member";

  return createPortal(
    <div
      aria-labelledby="stamp-sent-confirmation-title"
      aria-modal="true"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0F0F14]/55 p-4 backdrop-blur-[2px] dark:bg-black/72"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
      role="dialog"
    >
      <div className="w-full max-w-[680px] rounded-3xl border border-black/6 bg-white p-6 shadow-[0_24px_64px_rgba(0,0,0,0.22)] sm:p-8 dark:border-[#262535] dark:bg-[#12121A] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
        <div className="flex items-start justify-between gap-4">
          <h2
            className="font-rubik text-[24px] leading-[1.25] font-bold tracking-[-0.01em] text-[#18181B] sm:text-[26px] dark:text-[#F5F5F7]"
            id="stamp-sent-confirmation-title"
          >
            A small badge. A big thank-you.
          </h2>

          <button
            aria-label="Close stamp confirmation"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] transition hover:bg-[#F7F7F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3D] dark:bg-[#1A1A24] dark:text-[#E5E7EB] dark:hover:bg-[#232230]"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" className="size-4" strokeWidth={2.2} />
          </button>
        </div>

        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[#F5D6E8] bg-[#FFF7FB] px-6 py-8 text-center dark:border-[#372E4A] dark:bg-[#221C2D]">
          <div className="relative inline-flex items-center justify-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-full bg-gradient-to-tr from-[#FF7FC0]/25 via-[#FF813E]/20 to-transparent blur-xl dark:from-[#FF7FC0]/20 dark:via-[#FF813E]/15"
            />
            <StampArtwork
              className="relative drop-shadow-[0_10px_24px_rgba(0,0,0,0.10)] dark:drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
              design={stamp?.design}
              size={108}
            />
          </div>

          <p className="mt-5 text-[16px] leading-[1.45] font-semibold text-[#18181B] dark:text-[#F5F5F7]">
            Your stamp is now on {safeRecipient}&apos;s profile.
          </p>
          <p className="mt-1.5 max-w-[420px] text-[13px] leading-[1.5] text-[#6B7280] dark:text-[#9CA3AF]">
            It stays in their Stamps collection and updates automatically
            whenever you customize your stamp.
          </p>
        </div>

        <div className="mt-6 flex items-center justify-end">
          <button
            className="inline-flex h-11 min-w-[116px] cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-7 text-[14px] font-semibold text-[#1A1A1A] shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
            onClick={onClose}
            type="button"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
