import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { STAMP_ICONS } from "../../data/stampIcons";
import {
  DEFAULT_STAMP_DESIGN,
  normalizeStampDesign,
} from "../../data/stampStore";
import StampArtwork from "./StampArtwork";
import StampColorPickerCard from "./StampColorPickerCard";
import StampIcon from "./StampIcon";

function getGridColumnCount(gridEl) {
  if (!gridEl || typeof window === "undefined") return 11;
  const template = window.getComputedStyle(gridEl).gridTemplateColumns;
  if (!template) return 11;
  const count = template.trim().split(/\s+/).filter(Boolean).length;
  return count > 0 ? count : 11;
}

function CreateCustomStampDialog({
  initialStamp,
  submitLabel,
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialStamp);
  const resolvedSubmitLabel =
    submitLabel || (isEditing ? "Save stamp" : "Create stamp");
  const [draft, setDraft] = useState(() =>
    normalizeStampDesign(initialStamp, DEFAULT_STAMP_DESIGN),
  );
  const gridRef = useRef(null);
  const iconButtonRefs = useRef([]);

  useEffect(() => {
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
  }, [onClose]);

  if (typeof document === "undefined") return null;

  const selectedIconIndex = Math.max(
    0,
    STAMP_ICONS.findIndex((icon) => icon.id === draft.iconId),
  );

  const handleIconKeyDown = (event, index) => {
    const total = STAMP_ICONS.length;
    if (total === 0) return;

    let nextIndex = -1;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % total;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + total) % total;
    } else if (event.key === "ArrowDown") {
      const cols = getGridColumnCount(gridRef.current);
      nextIndex = Math.min(total - 1, index + cols);
    } else if (event.key === "ArrowUp") {
      const cols = getGridColumnCount(gridRef.current);
      nextIndex = Math.max(0, index - cols);
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextIcon = STAMP_ICONS[nextIndex];
    if (!nextIcon) return;
    setDraft((current) => ({ ...current, iconId: nextIcon.id }));
    iconButtonRefs.current[nextIndex]?.focus();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave?.(draft);
  };

  return createPortal(
    <div
      aria-labelledby="create-custom-stamp-title"
      aria-modal="true"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0F0F14]/55 p-4 backdrop-blur-[2px] dark:bg-black/72"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
      role="dialog"
    >
      <form
        className="flex max-h-[92vh] w-full max-w-[784px] flex-col rounded-[20px] border border-black/6 bg-white px-5 py-5 shadow-[0_24px_64px_rgba(0,0,0,0.22)] sm:px-7 sm:py-6 dark:border-[#262535] dark:bg-[#12121A] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
        onSubmit={handleSubmit}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              className="font-rubik text-[20px] leading-[1.2] font-bold tracking-[-0.01em] text-[#18181B] sm:text-[22px] dark:text-[#F5F5F7]"
              id="create-custom-stamp-title"
            >
              Create a custom stamp.
            </h2>
            <p className="mt-0.5 text-[12px] text-[#6B7280] dark:text-[#9CA3AF]">
              Turn a good feeling into something collectible.
            </p>
          </div>

          <button
            aria-label="Close stamp creator"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] transition hover:bg-[#F7F7F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3D] dark:bg-[#1A1A24] dark:text-[#E5E7EB] dark:hover:bg-[#232230]"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {/* Live Preview */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#F5D6E8] bg-[#FFF7FB] px-5 py-4 dark:border-[#372E4A] dark:bg-[#221C2D]">
            <span className="text-[10px] font-semibold tracking-[0.08em] text-[#777777] uppercase dark:text-[#9CA3AF]">
              LIVE PREVIEW
            </span>
            <StampArtwork
              className="mt-2.5"
              design={draft}
              size={100}
              variant="preview"
            />
          </div>

          {/* Choose an icon (all 56 Figma icons) */}
          <div className="mt-4">
            <h3 className="text-[13px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
              Choose an icon
            </h3>
            <div className="mt-2 h-[172px] overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white p-2.5 dark:border-[#2D2C3D] dark:bg-[#181722]">
              <div
                aria-label="Stamp icons"
                className="grid grid-cols-5 gap-x-1.5 gap-y-1.5 sm:grid-cols-8 lg:grid-cols-11"
                ref={gridRef}
                role="radiogroup"
              >
                {STAMP_ICONS.map((icon, index) => {
                  const isSelected = index === selectedIconIndex;
                  return (
                    <button
                      aria-checked={isSelected}
                      aria-label={icon.label}
                      className={
                        isSelected
                          ? "flex h-[45px] w-full cursor-pointer items-center justify-center rounded-lg border-2 border-[#FF813E] bg-[#FFF3E6] text-[#FF813E] transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF813E] dark:border-[#FF813E] dark:bg-[#2E2018] dark:text-[#FF813E]"
                          : "flex h-[45px] w-full cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#374151] transition hover:border-[#D1D5DB] hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] dark:border-[#2F2D40] dark:bg-[#1C1B26] dark:text-[#E5E7EB] dark:hover:border-[#464460] dark:hover:bg-[#242233]"
                      }
                      key={icon.id}
                      onClick={() =>
                        setDraft((current) => ({ ...current, iconId: icon.id }))
                      }
                      onKeyDown={(event) => handleIconKeyDown(event, index)}
                      ref={(node) => {
                        iconButtonRefs.current[index] = node;
                      }}
                      role="radio"
                      tabIndex={isSelected ? 0 : -1}
                      title={icon.label}
                      type="button"
                    >
                      <StampIcon
                        iconId={icon.id}
                        size={22}
                        strokeWidth={1.65}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Stamp colors */}
          <div className="mt-4">
            <h3 className="text-[13px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
              Stamp colors
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-3">
              <StampColorPickerCard
                label="Stamp background color"
                onChange={(bgColor) =>
                  setDraft((current) => ({ ...current, bgColor }))
                }
                value={draft.bgColor}
              />
              <StampColorPickerCard
                label="Icon color"
                onChange={(iconColor) =>
                  setDraft((current) => ({ ...current, iconColor }))
                }
                value={draft.iconColor}
              />
              <StampColorPickerCard
                label="Circular border color"
                onChange={(borderColor) =>
                  setDraft((current) => ({ ...current, borderColor }))
                }
                value={draft.borderColor}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-end gap-3 border-t border-[#ECEEF2] pt-4 dark:border-[#262535]">
          <button
            className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-5 text-[11px] font-semibold text-[#18181B] transition hover:bg-[#F7F7F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3E] dark:bg-[#161620] dark:text-[#F3F4F6] dark:hover:bg-[#1F1F2C]"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>

          <button
            className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-5 text-[11px] font-semibold text-[#1A1A1A] shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
            type="submit"
          >
            {resolvedSubmitLabel}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}

export default function CreateCustomStampModal({
  isOpen,
  initialStamp = null,
  submitLabel = "",
  onClose,
  onSave,
}) {
  if (!isOpen) return null;

  return (
    <CreateCustomStampDialog
      initialStamp={initialStamp}
      onClose={onClose}
      onSave={onSave}
      submitLabel={submitLabel}
    />
  );
}
