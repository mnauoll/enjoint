import { createElement, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CircleHelp } from "lucide-react";
import { getEventCategoryIcon } from "../../data/eventTypes";
import {
  EVENT_AUDIENCE,
  LGBT_FRIENDLY_NOTE,
  getEventAudience,
  getEventAudienceLabel,
  getEventCategoryLabel,
} from "./eventUtils";

export function LgbtFriendlyHelpIcon({ isDark = false, size = 13, className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const triggerRef = useRef(null);
  const tooltipId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const tooltipWidth = Math.min(248, window.innerWidth - 24);
      const viewportPadding = 12;
      const gap = 8;
      const centeredLeft = rect.left + rect.width / 2 - tooltipWidth / 2;
      const clampedLeft = Math.max(
        viewportPadding,
        Math.min(centeredLeft, window.innerWidth - tooltipWidth - viewportPadding),
      );
      const placeBelow = rect.top < 110;

      setPosition({
        left: clampedLeft,
        top: placeBelow ? rect.bottom + gap : rect.top - gap,
        width: tooltipWidth,
        placeBelow,
      });
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <span
        aria-describedby={isOpen ? tooltipId : undefined}
        aria-label="About LGBT-friendly events"
        className={`inline-flex shrink-0 cursor-help items-center justify-center rounded-full text-current/70 transition hover:text-[#e65a9c] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#ff7fc0] dark:hover:text-[#ff8ac0] ${className}`}
        onBlur={() => setIsOpen(false)}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setIsOpen((open) => !open);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.stopPropagation();
            setIsOpen((open) => !open);
          }
        }}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onPointerDown={(event) => event.stopPropagation()}
        ref={triggerRef}
        role="button"
        tabIndex={0}
      >
        <CircleHelp size={size} />
      </span>

      {isOpen &&
        position &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`pointer-events-none fixed z-[1400] rounded-xl border px-3 py-2 font-sans text-[11px] leading-relaxed font-normal shadow-xl ${
              isDark
                ? "border-white/15 bg-[#1b222d] text-white/90"
                : "border-gray-200 bg-white text-[#262626]"
            }`}
            id={tooltipId}
            role="tooltip"
            style={{
              left: position.left,
              top: position.top,
              width: position.width,
              transform: position.placeBelow ? "none" : "translateY(-100%)",
            }}
          >
            {LGBT_FRIENDLY_NOTE}
          </div>,
          document.body,
        )}
    </>
  );
}

export function EventCategoryIcon({ category, ...props }) {
  return createElement(getEventCategoryIcon(category), props);
}

export function EventCategoryBadge({ event, isDark = false }) {
  const label = getEventCategoryLabel(event);

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
        isDark
          ? "bg-[#ff65ac]/15 text-[#ff8ac0]"
          : "bg-[#ffe8f3] text-[#ad316b]"
      }`}
    >
      <EventCategoryIcon aria-hidden="true" category={label} className="shrink-0" size={11} />
      <span className="truncate">{label}</span>
    </span>
  );
}

export function EventAudienceBadge({ event, isDark = false, showHelp = true }) {
  const audience = getEventAudience(event);
  const label = getEventAudienceLabel(event);

  const toneClass =
    audience === EVENT_AUDIENCE.WOMEN_ONLY
      ? isDark
        ? "border border-[#ff7fc0]/30 bg-[#382534] text-[#ff9ece]"
        : "border border-[#f3bdd7] bg-[#fdf0f6] text-[#a62c67]"
      : audience === EVENT_AUDIENCE.LGBT_FRIENDLY
        ? isDark
          ? "border border-[#c084fc]/35 bg-[linear-gradient(90deg,rgba(255,101,172,0.16),rgba(168,85,247,0.18),rgba(56,189,248,0.16))] text-[#f3d4ff]"
          : "border border-[#e4c7ff] bg-[linear-gradient(90deg,#fff0f7,#f6eeff,#eef8ff)] text-[#6d28a8]"
        : isDark
          ? "border border-white/10 bg-[#202630] text-white/75"
          : "border border-gray-200 bg-gray-100 text-gray-700";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${toneClass}`}
    >
      <span>{label}</span>
      {showHelp && audience === EVENT_AUDIENCE.LGBT_FRIENDLY && (
        <LgbtFriendlyHelpIcon isDark={isDark} size={11} />
      )}
    </span>
  );
}
