import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  DEFAULT_BANNER_URL,
  DEFAULT_CANVAS_COLOR,
} from "../../data/profilePresets";
import {
  clamp,
  getContrastTextColor,
  hexToHsv,
  hsvToHex,
  normalizeHex,
  pointerToHue,
  pointerToSv,
} from "../../utils/colorUtils";

export default function CanvasColorPickerModal({
  bannerUrl,
  initialColor,
  onClose,
  onSelectColor,
  username,
}) {
  const safeInitial = normalizeHex(initialColor, DEFAULT_CANVAS_COLOR);
  const [hsv, setHsv] = useState(() => hexToHsv(safeInitial));
  const [hexDraft, setHexDraft] = useState(safeInitial);
  const [isEditingHex, setIsEditingHex] = useState(false);
  const [bannerError, setBannerError] = useState(false);

  const svPadRef = useRef(null);
  const hueBarRef = useRef(null);
  const activeDragRef = useRef(null);

  const draftHex = hsvToHex(hsv.h, hsv.s, hsv.v);
  const pureHueHex = hsvToHex(hsv.h, 1, 1);
  const contrastTextColor = getContrastTextColor(draftHex);
  const displayedBanner =
    bannerError || !bannerUrl ? DEFAULT_BANNER_URL : bannerUrl;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const updateSvFromPointer = (clientX, clientY) => {
    const pad = svPadRef.current;
    if (!pad) return;
    const { s, v } = pointerToSv(clientX, clientY, pad.getBoundingClientRect());
    setHsv((current) => {
      const next = { ...current, s, v };
      setHexDraft(hsvToHex(next.h, next.s, next.v));
      return next;
    });
    setIsEditingHex(false);
  };

  const updateHueFromPointer = (clientX) => {
    const bar = hueBarRef.current;
    if (!bar) return;
    const h = pointerToHue(clientX, bar.getBoundingClientRect());
    setHsv((current) => {
      const next = { ...current, h };
      setHexDraft(hsvToHex(next.h, next.s, next.v));
      return next;
    });
    setIsEditingHex(false);
  };

  const handleSvPointerDown = (event) => {
    event.preventDefault();
    activeDragRef.current = "sv";
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateSvFromPointer(event.clientX, event.clientY);
  };

  const handleSvPointerMove = (event) => {
    if (activeDragRef.current !== "sv") return;
    updateSvFromPointer(event.clientX, event.clientY);
  };

  const handleHuePointerDown = (event) => {
    event.preventDefault();
    activeDragRef.current = "hue";
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateHueFromPointer(event.clientX);
  };

  const handleHuePointerMove = (event) => {
    if (activeDragRef.current !== "hue") return;
    updateHueFromPointer(event.clientX);
  };

  const handlePointerEnd = (event) => {
    if (activeDragRef.current) {
      activeDragRef.current = null;
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    }
  };

  const handleSvKeyDown = (event) => {
    const step = event.shiftKey ? 0.1 : 0.02;
    let deltaS = 0;
    let deltaV = 0;
    if (event.key === "ArrowLeft") deltaS = -step;
    else if (event.key === "ArrowRight") deltaS = step;
    else if (event.key === "ArrowUp") deltaV = step;
    else if (event.key === "ArrowDown") deltaV = -step;
    else return;

    event.preventDefault();
    setHsv((current) => {
      const next = {
        ...current,
        s: clamp(current.s + deltaS, 0, 1),
        v: clamp(current.v + deltaV, 0, 1),
      };
      setHexDraft(hsvToHex(next.h, next.s, next.v));
      return next;
    });
    setIsEditingHex(false);
  };

  const handleHueKeyDown = (event) => {
    const step = event.shiftKey ? 15 : 3;
    let deltaH = 0;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") deltaH = -step;
    else if (event.key === "ArrowRight" || event.key === "ArrowUp")
      deltaH = step;
    else return;

    event.preventDefault();
    setHsv((current) => {
      const next = { ...current, h: clamp(current.h + deltaH, 0, 360) };
      setHexDraft(hsvToHex(next.h, next.s, next.v));
      return next;
    });
    setIsEditingHex(false);
  };

  const handleHexInputChange = (value) => {
    setIsEditingHex(true);
    setHexDraft(value);
    const parsed = normalizeHex(value, null);
    if (parsed) {
      setHsv(hexToHsv(parsed));
    }
  };

  const handleHexInputBlur = () => {
    setIsEditingHex(false);
    setHexDraft(draftHex);
  };

  return (
    <div
      aria-labelledby="canvas-color-picker-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F14]/55 p-4 backdrop-blur-[2px] dark:bg-black/72"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
    >
      <section className="max-h-[92vh] w-full max-w-[760px] overflow-y-auto rounded-3xl border border-black/6 bg-white p-6 text-[#18181B] shadow-[0_24px_64px_rgba(0,0,0,0.22)] sm:p-8 dark:border-[#262535] dark:bg-[#12121A] dark:text-[#F5F5F7] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              className="font-rubik text-[24px] leading-[1.25] font-bold tracking-[-0.015em] sm:text-[28px]"
              id="canvas-color-picker-title"
            >
              Find your color.
            </h2>
            <p className="mt-1.5 text-[14px] text-[#4B5563] dark:text-[#B4B4C2]">
              Choose a precise shade for the main profile page background.
            </p>
          </div>
          <button
            aria-label="Close color picker"
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] transition hover:border-[#FF7FC0] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3D] dark:bg-[#1A1A24] dark:text-[#E5E7EB] dark:hover:border-[#FF7FC0] dark:hover:text-white"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </header>

        <div className="mt-6">
          <h3 className="font-rubik text-[17px] font-bold sm:text-[18px]">
            Your profile preview
          </h3>
          <div className="mt-3 overflow-hidden rounded-2xl border border-black/8 shadow-xs dark:border-white/10">
            <div className="h-[112px] w-full overflow-hidden bg-[#1D1B22]">
              <img
                alt=""
                className="h-full w-full object-cover object-center"
                onError={() => setBannerError(true)}
                src={displayedBanner}
              />
            </div>
            <div
              className="min-h-[100px] px-5 py-4 transition-colors duration-75"
              style={{
                backgroundColor: draftHex,
                color: contrastTextColor,
              }}
            >
              <p className="truncate font-rubik text-[16px] font-bold">
                {username || "Your username"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div
            aria-label="Color saturation and brightness"
            aria-roledescription="2D color picker"
            className="relative h-[220px] w-full cursor-crosshair touch-none rounded-2xl select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] sm:h-[254px]"
            onKeyDown={handleSvKeyDown}
            onPointerCancel={handlePointerEnd}
            onPointerDown={handleSvPointerDown}
            onPointerMove={handleSvPointerMove}
            onPointerUp={handlePointerEnd}
            ref={svPadRef}
            role="application"
            tabIndex={0}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl border border-black/10 dark:border-white/10"
              style={{ backgroundColor: pureHueHex }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, #FFFFFF 0%, rgba(255, 255, 255, 0) 100%)",
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000000 100%)",
                }}
              />
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
              style={{
                left: `${hsv.s * 100}%`,
                top: `${(1 - hsv.v) * 100}%`,
                backgroundColor: draftHex,
              }}
            />
          </div>

          <div
            aria-label="Hue"
            aria-valuemax={360}
            aria-valuemin={0}
            aria-valuenow={Math.round(hsv.h)}
            className="relative mt-4 h-[18px] w-full cursor-pointer touch-none rounded-full select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
            onKeyDown={handleHueKeyDown}
            onPointerCancel={handlePointerEnd}
            onPointerDown={handleHuePointerDown}
            onPointerMove={handleHuePointerMove}
            onPointerUp={handlePointerEnd}
            ref={hueBarRef}
            role="slider"
            style={{
              background:
                "linear-gradient(90deg, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)",
            }}
            tabIndex={0}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 size-[22px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_1px_5px_rgba(0,0,0,0.45)]"
              style={{
                left: `${(hsv.h / 360) * 100}%`,
                backgroundColor: pureHueHex,
              }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2.5 rounded-full border border-[#E5E7EB] bg-[#F7F7F9] py-1.5 pr-4 pl-2 text-[13px] font-medium dark:border-[#2E2D3E] dark:bg-[#191824]">
              <span
                aria-hidden="true"
                className="size-6 shrink-0 rounded-full border border-black/15 dark:border-white/20"
                style={{ backgroundColor: draftHex }}
              />
              <span className="text-[11px] font-semibold tracking-wider text-[#777777] uppercase dark:text-[#848699]">
                HEX
              </span>
              <input
                aria-label="Profile canvas color hex code"
                className="w-[78px] bg-transparent font-mono text-[13px] font-semibold tracking-wide text-[#18181B] uppercase outline-none dark:text-[#F5F5F7]"
                maxLength={7}
                onBlur={handleHexInputBlur}
                onChange={(event) => handleHexInputChange(event.target.value)}
                spellCheck={false}
                type="text"
                value={isEditingHex ? hexDraft : draftHex}
              />
            </label>
            <span className="text-[12px] text-[#777777] dark:text-[#848699]">
              Main profile canvas only
            </span>
          </div>
        </div>

        <footer className="mt-6 flex items-center justify-between gap-3">
          <button
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-6 text-[14px] font-semibold text-[#18181B] transition hover:border-[#FF7FC0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3E] dark:bg-[#161620] dark:text-[#F3F4F6] dark:hover:border-[#FF7FC0]"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-6 text-[14px] font-semibold text-[#1A1A1A] shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
            onClick={() => {
              onSelectColor(draftHex);
              onClose();
            }}
            type="button"
          >
            Use this color
          </button>
        </footer>
      </section>
    </div>
  );
}
