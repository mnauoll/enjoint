import { useRef, useState } from "react";
import { hexToHsv, hsvToHex, parseHexInput } from "../../data/colorUtils";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export default function StampColorPickerCard({ label, value, onChange }) {
  const normalizedValue = parseHexInput(value) || "#000000";
  const parsedHsv = hexToHsv(normalizedValue);

  // Preserve hue when saturation/value collapses to white/gray/black.
  const [preservedHue, setPreservedHue] = useState(parsedHsv.h);
  const [editingHex, setEditingHex] = useState(null);

  const padRef = useRef(null);
  const hueRef = useRef(null);

  const hue = parsedHsv.s > 0 && parsedHsv.v > 0 ? parsedHsv.h : preservedHue;
  const sat = parsedHsv.s;
  const val = parsedHsv.v;

  const commitHsv = (nextH, nextS, nextV) => {
    setPreservedHue(nextH);
    const nextHex = hsvToHex(nextH, nextS, nextV);
    setEditingHex(null);
    onChange(nextHex);
  };

  const updateFromPad = (clientX, clientY) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const nextS = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    const nextV = clamp((1 - (clientY - rect.top) / rect.height) * 100, 0, 100);
    commitHsv(hue, nextS, nextV);
  };

  const updateFromHue = (clientX) => {
    const rect = hueRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const nextH = clamp(((clientX - rect.left) / rect.width) * 360, 0, 359.9);
    commitHsv(nextH, sat, val);
  };

  const pureHueHex = hsvToHex(hue, 100, 100);
  const displayedHex = editingHex !== null ? editingHex : normalizedValue;

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-[13px] dark:border-[#2E2D40] dark:bg-[#1A1925]">
      <div className="text-[13px] font-semibold text-[#18181B] dark:text-[#F5F5F7]">
        {label}
      </div>

      {/* 2D Saturation / Brightness pad */}
      <div
        aria-label={`${label} saturation and brightness`}
        className="relative mt-2.5 h-[84px] w-full cursor-crosshair select-none touch-none overflow-hidden rounded-lg border border-black/8 dark:border-white/10"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          updateFromPad(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (event.buttons === 0) return;
          updateFromPad(event.clientX, event.clientY);
        }}
        ref={padRef}
        style={{ backgroundColor: pureHueHex }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: "linear-gradient(90deg, #FFFFFF 0%, transparent 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: "linear-gradient(180deg, transparent 0%, #000000 100%)",
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.5)]"
          style={{
            left: `${sat}%`,
            top: `${100 - val}%`,
            backgroundColor: normalizedValue,
          }}
        />
      </div>

      {/* Rainbow Hue bar */}
      <div
        aria-label={`${label} hue`}
        aria-valuemax={360}
        aria-valuemin={0}
        aria-valuenow={Math.round(hue)}
        className="relative mt-3 h-2.5 w-full cursor-pointer select-none touch-none rounded-full"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowUp") {
            event.preventDefault();
            commitHsv((hue + 10) % 360, sat, val);
          } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
            event.preventDefault();
            commitHsv((hue + 350) % 360, sat, val);
          }
        }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          updateFromHue(event.clientX);
        }}
        onPointerMove={(event) => {
          if (event.buttons === 0) return;
          updateFromHue(event.clientX);
        }}
        ref={hueRef}
        role="slider"
        style={{
          background:
            "linear-gradient(90deg, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)",
        }}
        tabIndex={0}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
          style={{
            left: `${clamp((hue / 360) * 100, 0, 100)}%`,
            backgroundColor: pureHueHex,
          }}
        />
      </div>

      {/* Swatch + HEX input */}
      <div className="mt-3 flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="size-[19px] shrink-0 rounded-[4px] border border-black/10 dark:border-white/15"
          style={{ backgroundColor: normalizedValue }}
        />
        <input
          aria-label={`${label} hex value`}
          className="w-24 rounded px-1 py-0.5 font-mono text-[13px] font-medium uppercase text-[#18181B] outline-none focus:ring-2 focus:ring-[#FF813E]/60 dark:text-[#F5F5F7]"
          maxLength={7}
          onBlur={() => {
            if (editingHex !== null) {
              const parsed = parseHexInput(editingHex);
              if (parsed) {
                onChange(parsed);
              }
            }
            setEditingHex(null);
          }}
          onChange={(event) => {
            const raw = event.target.value.toUpperCase();
            setEditingHex(raw);
            const parsed = parseHexInput(raw);
            if (parsed) {
              const nextHsv = hexToHsv(parsed);
              if (nextHsv.s > 0 && nextHsv.v > 0) {
                setPreservedHue(nextHsv.h);
              }
              onChange(parsed);
            }
          }}
          onFocus={() => setEditingHex(normalizedValue)}
          spellCheck={false}
          type="text"
          value={displayedHex}
        />
      </div>
    </div>
  );
}
