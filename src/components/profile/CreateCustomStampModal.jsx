import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { STAMP_ICONS } from "../../data/stampIcons";
import {
  DEFAULT_STAMP_DESIGN,
  buildScallopCirclePath,
  normalizeStampDesign,
} from "../../data/stampStore";
import StampArtwork from "./StampArtwork";
import StampColorPickerCard from "./StampColorPickerCard";
import StampIcon from "./StampIcon";
import { StylishScrollbarTrack } from "../ui/StylishScroll";
import { useStylishScroll } from "../ui/useStylishScroll";

const MINI_SCALLOP_PATH = buildScallopCirclePath(10, 10, 8.6, 7.0, 16);

const SHAPE_OPTIONS = [
  { id: "scalloped", label: "Wavy edge" },
  { id: "circle", label: "Plain circle" },
];

const BORDER_STYLE_OPTIONS = [
  { id: "dashed", label: "Dashed" },
  { id: "solid", label: "Solid" },
];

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
  const controlsScroll = useStylishScroll();
  const iconsScroll = useStylishScroll();
  const gridRef = useRef(null);
  const iconButtonRefs = useRef([]);
  const shapeButtonRefs = useRef([]);
  const borderStyleButtonRefs = useRef([]);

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

  const handleShapeKeyDown = (event, index) => {
    const total = SHAPE_OPTIONS.length;
    let nextIndex = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % total;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextOption = SHAPE_OPTIONS[nextIndex];
    if (!nextOption) return;
    setDraft((current) => ({ ...current, shape: nextOption.id }));
    shapeButtonRefs.current[nextIndex]?.focus();
  };

  const handleBorderStyleKeyDown = (event, index) => {
    const total = BORDER_STYLE_OPTIONS.length;
    let nextIndex = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % total;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextOption = BORDER_STYLE_OPTIONS[nextIndex];
    if (!nextOption) return;
    setDraft((current) => ({ ...current, borderStyle: nextOption.id }));
    borderStyleButtonRefs.current[nextIndex]?.focus();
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
        className="flex max-h-[92vh] w-full max-w-[784px] flex-col rounded-[20px] border border-black/6 bg-white px-5 py-4 shadow-[0_24px_64px_rgba(0,0,0,0.22)] sm:px-7 sm:py-5 dark:border-[#262535] dark:bg-[#12121A] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
        onSubmit={handleSubmit}
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3">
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

        {/* Pinned Live Preview — stays visible while scrolling icons or colors */}
        <div className="mt-3 flex shrink-0 flex-col items-center justify-center rounded-xl border border-[#F5D6E8] bg-[#FFF7FB] px-5 py-3 dark:border-[#372E4A] dark:bg-[#221C2D]">
          <span className="text-[10px] font-semibold tracking-[0.08em] text-[#777777] uppercase dark:text-[#9CA3AF]">
            LIVE PREVIEW
          </span>
          <StampArtwork
            className="mt-2 drop-shadow-[0_6px_18px_rgba(0,0,0,0.08)] dark:drop-shadow-[0_10px_22px_rgba(0,0,0,0.4)]"
            design={draft}
            size={88}
          />
        </div>

        {/* Scrollable controls */}
        <div className="relative mt-3 flex min-h-0 flex-1 flex-col">
        <div
          ref={controlsScroll.setScrollerRef}
          onScroll={controlsScroll.updateScrollState}
          className="no-scrollbar min-h-0 flex-1 overflow-y-auto pr-3"
        >
          {/* Choose an icon */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[13px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
                Choose an icon
              </h3>
              <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                {STAMP_ICONS.length} icons
              </span>
            </div>
            <div className="relative mt-1.5 h-[160px] rounded-xl border border-[#E5E7EB] bg-white dark:border-[#2D2C3D] dark:bg-[#181722]">
              <div
                ref={iconsScroll.setScrollerRef}
                onScroll={iconsScroll.updateScrollState}
                className="no-scrollbar size-full overflow-y-auto p-2 pr-3.5"
              >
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
              <StylishScrollbarTrack
                scroll={iconsScroll}
                className="absolute top-2 right-1.5 bottom-2"
              />
            </div>
          </div>

          {/* Stamp shape & Line style */}
          <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <h3 className="text-[13px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
                Stamp shape
              </h3>
              <div
                aria-label="Stamp shape"
                className="mt-1.5 grid grid-cols-2 gap-2"
                role="radiogroup"
              >
                {SHAPE_OPTIONS.map((option, index) => {
                  const isSelected = draft.shape === option.id;
                  const isScallopedOption = option.id === "scalloped";
                  return (
                    <button
                      aria-checked={isSelected}
                      className={
                        isSelected
                          ? "flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#FF813E] bg-[#FFF3E6] px-3 text-[12px] font-semibold text-[#18181B] transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF813E] dark:border-[#FF813E] dark:bg-[#2E2018] dark:text-[#F5F5F7]"
                          : "flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3 text-[12px] font-medium text-[#374151] transition hover:border-[#D1D5DB] hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] dark:border-[#2F2D40] dark:bg-[#1C1B26] dark:text-[#E5E7EB] dark:hover:border-[#464460] dark:hover:bg-[#242233]"
                      }
                      key={option.id}
                      onClick={() =>
                        setDraft((current) => ({
                          ...current,
                          shape: option.id,
                        }))
                      }
                      onKeyDown={(event) => handleShapeKeyDown(event, index)}
                      ref={(node) => {
                        shapeButtonRefs.current[index] = node;
                      }}
                      role="radio"
                      tabIndex={isSelected ? 0 : -1}
                      type="button"
                    >
                      <svg
                        aria-hidden="true"
                        className={
                          isSelected
                            ? "size-4 shrink-0 text-[#FF813E]"
                            : "size-4 shrink-0 text-[#6B7280] dark:text-[#9CA3AF]"
                        }
                        viewBox="0 0 20 20"
                      >
                        {isScallopedOption ? (
                          <path
                            d={MINI_SCALLOP_PATH}
                            fill="currentColor"
                            fillOpacity="0.16"
                            stroke="currentColor"
                            strokeLinejoin="round"
                            strokeWidth="1.4"
                          />
                        ) : (
                          <circle
                            cx="10"
                            cy="10"
                            fill="currentColor"
                            fillOpacity="0.16"
                            r="7.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                          />
                        )}
                      </svg>
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-[13px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
                Line style
              </h3>
              <div
                aria-label="Line style"
                className="mt-1.5 grid grid-cols-2 gap-2"
                role="radiogroup"
              >
                {BORDER_STYLE_OPTIONS.map((option, index) => {
                  const isSelected = draft.borderStyle === option.id;
                  const isDashedOption = option.id === "dashed";
                  return (
                    <button
                      aria-checked={isSelected}
                      className={
                        isSelected
                          ? "flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#FF813E] bg-[#FFF3E6] px-3 text-[12px] font-semibold text-[#18181B] transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF813E] dark:border-[#FF813E] dark:bg-[#2E2018] dark:text-[#F5F5F7]"
                          : "flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3 text-[12px] font-medium text-[#374151] transition hover:border-[#D1D5DB] hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] dark:border-[#2F2D40] dark:bg-[#1C1B26] dark:text-[#E5E7EB] dark:hover:border-[#464460] dark:hover:bg-[#242233]"
                      }
                      key={option.id}
                      onClick={() =>
                        setDraft((current) => ({
                          ...current,
                          borderStyle: option.id,
                        }))
                      }
                      onKeyDown={(event) =>
                        handleBorderStyleKeyDown(event, index)
                      }
                      ref={(node) => {
                        borderStyleButtonRefs.current[index] = node;
                      }}
                      role="radio"
                      tabIndex={isSelected ? 0 : -1}
                      type="button"
                    >
                      <svg
                        aria-hidden="true"
                        className={
                          isSelected
                            ? "size-4 shrink-0 text-[#FF813E]"
                            : "size-4 shrink-0 text-[#6B7280] dark:text-[#9CA3AF]"
                        }
                        viewBox="0 0 20 20"
                      >
                        <circle
                          cx="10"
                          cy="10"
                          fill="none"
                          r="7.5"
                          stroke="currentColor"
                          strokeDasharray={isDashedOption ? "2.4 2.6" : undefined}
                          strokeLinecap={isDashedOption ? "round" : undefined}
                          strokeWidth="1.8"
                        />
                      </svg>
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Stamp colors */}
          <div className="mt-3.5">
            <h3 className="text-[13px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
              Stamp colors
            </h3>
            <div className="mt-1.5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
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
        <StylishScrollbarTrack
          scroll={controlsScroll}
          className="absolute top-1 right-0.5 bottom-1"
        />
        </div>

        {/* Footer */}
        <div className="mt-4 flex shrink-0 items-center justify-end gap-3 border-t border-[#ECEEF2] pt-3.5 dark:border-[#262535]">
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
