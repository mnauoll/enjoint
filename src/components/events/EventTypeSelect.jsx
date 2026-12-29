import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export default function EventTypeSelect({
  id,
  label,
  value,
  selectedValues = [],
  multiple = false,
  allOptionLabel = "All categories",
  onChange,
  options,
  isDark,
  variant = "default",
}) {
  const isHeader = variant === "header";
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState(null);
  const containerRef = useRef(null);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const gap = 6;
      const padding = 8;
      const below = window.innerHeight - rect.bottom - gap - padding;
      const above = rect.top - gap - padding;
      const openAbove = below < 160 && above > below;
      const maxHeight = Math.min(260, Math.max(0, openAbove ? above : below));
      setMenuPosition({
        left: rect.left,
        top: openAbove ? Math.max(padding, rect.top - gap - maxHeight) : rect.bottom + gap,
        width: rect.width,
        maxHeight,
      });
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || menuRef.current?.contains(document.activeElement)) return;
    const items = menuRef.current?.querySelectorAll('[role="option"]');
    if (!items?.length) return;
    if (multiple) {
      const firstSelected = selectedValues[0];
      const idx = firstSelected ? options.indexOf(firstSelected) + 1 : 0;
      items[idx >= 0 && idx < items.length ? idx : 0]?.focus();
    } else {
      const selectedIndex = options.indexOf(value);
      items[selectedIndex >= 0 ? selectedIndex : 0]?.focus();
    }
  }, [isOpen, multiple, options, selectedValues, value]);

  const moveFocus = (event, direction) => {
    const items = Array.from(menuRef.current?.querySelectorAll('[role="option"]') || []);
    const index = items.indexOf(event.currentTarget);
    items[(index + direction + items.length) % items.length]?.focus();
  };

  const handleOptionKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocus(event, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(event, -1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  const triggerText = multiple
    ? selectedValues.length === 0
      ? allOptionLabel
      : selectedValues.length === 1
        ? selectedValues[0]
        : `${selectedValues[0]} +${selectedValues.length - 1}`
    : value || "Select a category";

  const toggleMultiOption = (option) => {
    const exists = selectedValues.includes(option);
    const nextValues = exists
      ? selectedValues.filter((item) => item !== option)
      : [...selectedValues, option];
    onChange(nextValues);
  };

  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-medium" htmlFor={id} id={`${id}-label`}>
        {label}
      </label>
      <div className="relative" ref={containerRef}>
        <button
          aria-controls={`${id}-options`}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          className={`flex h-10 w-full cursor-pointer items-center justify-between rounded-full border px-4 pr-10 text-left text-xs outline-none transition focus:border-[#ff7fc0] ${
            isHeader
              ? isDark
                ? "border-white/10 bg-[#202630] text-white"
                : "border-gray-200 bg-gray-50 text-[#262626]"
              : isDark
                ? "border-[#69495c] bg-[#382a35] text-white"
                : "border-[#efd3df] bg-white/80 text-[#262626]"
          }`}
          id={id}
          onClick={() => setIsOpen((open) => !open)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setIsOpen(true);
            } else if (event.key === "Escape" && isOpen) {
              event.preventDefault();
              event.stopPropagation();
              setIsOpen(false);
            }
          }}
          ref={triggerRef}
          type="button"
        >
          <span className="truncate">{triggerText}</span>
          <ChevronDown aria-hidden="true" className="absolute right-3.5 text-current/60" size={15} />
        </button>
      </div>
      {isOpen &&
        menuPosition &&
        createPortal(
          <div
            aria-labelledby={`${id}-label`}
            aria-multiselectable={multiple || undefined}
            className={`fixed z-[1200] overflow-y-auto rounded-[14px] border p-[5px] shadow-xl ${
              isHeader
                ? isDark
                  ? "border-white/10 bg-[#1A212B]"
                  : "border-gray-200 bg-white"
                : isDark
                  ? "border-white/10 bg-[#382a35]"
                  : "border-[#efd3df] bg-white"
            }`}
            id={`${id}-options`}
            ref={menuRef}
            role="listbox"
            style={{
              left: menuPosition.left,
              top: menuPosition.top,
              width: menuPosition.width,
              maxHeight: menuPosition.maxHeight,
            }}
          >
            {multiple && (
              <button
                aria-selected={selectedValues.length === 0}
                className="event-type-option flex w-full items-center justify-between gap-2 rounded-[9px] border-0 px-3 py-2.5 text-left text-xs"
                onClick={() => onChange([])}
                onKeyDown={handleOptionKeyDown}
                role="option"
                style={{
                  background: selectedValues.length === 0 ? "rgba(255,127,192,.16)" : "transparent",
                  color: isDark ? "#fff" : "#262626",
                  cursor: "pointer",
                }}
                type="button"
              >
                <span className="truncate">{allOptionLabel}</span>
                {selectedValues.length === 0 && <Check className="shrink-0 text-[#ff65ac]" size={14} />}
              </button>
            )}
            {options.map((option) => {
              const isSelected = multiple ? selectedValues.includes(option) : value === option;
              return (
                <button
                  aria-selected={isSelected}
                  className="event-type-option flex w-full items-center justify-between gap-2 rounded-[9px] border-0 px-3 py-2.5 text-left text-xs"
                  key={option}
                  onClick={() => {
                    if (multiple) {
                      toggleMultiOption(option);
                    } else {
                      onChange(option);
                      setIsOpen(false);
                      triggerRef.current?.focus();
                    }
                  }}
                  onKeyDown={handleOptionKeyDown}
                  role="option"
                  style={{
                    background: isSelected ? "rgba(255,127,192,.16)" : "transparent",
                    color: isDark ? "#fff" : "#262626",
                    cursor: "pointer",
                  }}
                  type="button"
                >
                  <span className="truncate">{option}</span>
                  {multiple && isSelected && <Check className="shrink-0 text-[#ff65ac]" size={14} />}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
