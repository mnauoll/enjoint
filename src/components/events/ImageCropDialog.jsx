import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCcw, RotateCw, RefreshCw, X } from "lucide-react";

const MAX_BYTES = 1024 * 1024;

function normalizeAngle(deg) {
  if (!Number.isFinite(deg)) return 0;
  let normalized = ((((deg + 180) % 360) + 360) % 360) - 180;
  if (normalized === -180 && deg > 0) normalized = 180;
  return Math.round(normalized);
}

function computeRotatedCoverScale(imgW, imgH, frameW, frameH, angleDeg) {
  if (!imgW || !imgH || !frameW || !frameH) return 1;
  const theta = (angleDeg * Math.PI) / 180;
  const absCos = Math.abs(Math.cos(theta));
  const absSin = Math.abs(Math.sin(theta));
  const reqW = frameW * absCos + frameH * absSin;
  const reqH = frameW * absSin + frameH * absCos;
  return Math.max(reqW / imgW, reqH / imgH);
}

function clampRotatedOffset(offset, imgW, imgH, frameW, frameH, scale, angleDeg) {
  if (!imgW || !imgH || !frameW || !frameH) return { x: 0, y: 0 };
  const theta = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const absCos = Math.abs(cos);
  const absSin = Math.abs(sin);

  const reqW = frameW * absCos + frameH * absSin;
  const reqH = frameW * absSin + frameH * absCos;
  const maxLocalX = Math.max(0, (imgW * scale - reqW) / 2);
  const maxLocalY = Math.max(0, (imgH * scale - reqH) / 2);

  const localX = offset.x * cos + offset.y * sin;
  const localY = -offset.x * sin + offset.y * cos;

  const clampedLocalX = Math.min(maxLocalX, Math.max(-maxLocalX, localX));
  const clampedLocalY = Math.min(maxLocalY, Math.max(-maxLocalY, localY));

  return {
    x: clampedLocalX * cos - clampedLocalY * sin,
    y: clampedLocalX * sin + clampedLocalY * cos,
  };
}

export default function ImageCropDialog({
  src,
  isDark: propIsDark,
  onCancel,
  onConfirm,
  aspect: ASPECT = 16 / 9,
  outputWidth: OUTPUT_WIDTH = 1280,
  round = false,
  title = "Adjust photo",
  maxChars = MAX_BYTES / 0.75,
}) {
  const isDark =
    propIsDark ??
    (typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"));

  const frameRef = useRef(null);
  const dragRef = useRef(null);
  const [baseImg, setBaseImg] = useState(null);
  const [angle, setAngle] = useState(0);
  const [frame, setFrame] = useState({ w: 0, h: 0 });
  const [zoomPercent, setZoomPercent] = useState(100);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    const image = new Image();
    image.onload = () => setBaseImg(image);
    image.onerror = () => setError("This image could not be loaded.");
    image.src = src;
  }, [src]);

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return undefined;
    const measure = () =>
      setFrame({ w: node.clientWidth, h: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCancel?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  const zoom = zoomPercent / 100;
  const coverScale = baseImg
    ? computeRotatedCoverScale(
        baseImg.width,
        baseImg.height,
        frame.w,
        frame.h,
        angle,
      )
    : 1;
  const scale = coverScale * zoom;

  const updateTransform = (nextZoomPercent, nextAngle, nextOffset = offset) => {
    const clampedZoom = Math.min(400, Math.max(100, Math.round(nextZoomPercent)));
    const clampedAngle = Math.min(180, Math.max(-180, normalizeAngle(nextAngle)));
    setZoomPercent(clampedZoom);
    setAngle(clampedAngle);
    if (baseImg && frame.w && frame.h) {
      const nextCover = computeRotatedCoverScale(
        baseImg.width,
        baseImg.height,
        frame.w,
        frame.h,
        clampedAngle,
      );
      const nextScale = nextCover * (clampedZoom / 100);
      setOffset(
        clampRotatedOffset(
          nextOffset,
          baseImg.width,
          baseImg.height,
          frame.w,
          frame.h,
          nextScale,
          clampedAngle,
        ),
      );
    }
  };

  const applyOffset = (nextOffset) => {
    if (!baseImg) return;
    setOffset(
      clampRotatedOffset(
        nextOffset,
        baseImg.width,
        baseImg.height,
        frame.w,
        frame.h,
        scale,
        angle,
      ),
    );
  };

  const handleReset = () => {
    setZoomPercent(100);
    setAngle(0);
    setOffset({ x: 0, y: 0 });
  };

  const handleConfirm = () => {
    if (!baseImg || !frame.w || !frame.h) return;

    const approxSourceWidth = frame.w / scale;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.min(OUTPUT_WIDTH, Math.round(approxSourceWidth)));
    canvas.height = Math.max(1, Math.round(canvas.width / ASPECT));
    const ratio = canvas.width / frame.w;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(
      (frame.w / 2 + offset.x) * ratio,
      (frame.h / 2 + offset.y) * ratio,
    );
    ctx.rotate((angle * Math.PI) / 180);
    ctx.drawImage(
      baseImg,
      (-baseImg.width * scale * ratio) / 2,
      (-baseImg.height * scale * ratio) / 2,
      baseImg.width * scale * ratio,
      baseImg.height * scale * ratio,
    );
    ctx.restore();

    for (let shrink = 1; shrink >= 0.4; shrink -= 0.15) {
      const out = document.createElement("canvas");
      out.width = Math.max(1, Math.round(canvas.width * shrink));
      out.height = Math.max(1, Math.round(canvas.height * shrink));
      out.getContext("2d").drawImage(canvas, 0, 0, out.width, out.height);
      for (let quality = 0.9; quality >= 0.4; quality -= 0.1) {
        const dataUrl = out.toDataURL("image/jpeg", quality);
        if (dataUrl.length <= maxChars) {
          onConfirm(dataUrl);
          return;
        }
      }
    }
    setError("The cropped image is still too large. Try a smaller image.");
  };

  if (typeof document === "undefined") return null;

  const numberInputClass = `h-7 w-16 rounded-lg border px-2 text-center text-xs font-semibold outline-none transition focus:border-[#ff7fc0] ${
    isDark
      ? "border-white/15 bg-[#1b222c] text-white"
      : "border-gray-200 bg-gray-100 text-[#262626]"
  }`;

  return createPortal(
    <div
      aria-labelledby="crop-image-title"
      aria-modal="true"
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel?.();
      }}
      role="dialog"
    >
      <section
        className={`w-full ${round ? "max-w-[380px]" : "max-w-md"} rounded-3xl border p-5 font-rubik shadow-2xl ${
          isDark
            ? "border-[#29313b] bg-[#11161d] text-white"
            : "border-gray-200 bg-white text-[#262626]"
        }`}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-bold" id="crop-image-title">
            {title}
          </h2>
          <button
            aria-label="Cancel cropping"
            className="cursor-pointer rounded-full p-1.5 opacity-70 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
            onClick={onCancel}
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mb-3 text-xs opacity-70">
          Drag to reposition, and set the exact size and angle below.
        </p>

        <div
          className="relative mx-auto w-full max-w-[260px] cursor-grab touch-none select-none overflow-hidden rounded-2xl bg-black active:cursor-grabbing"
          onPointerCancel={() => {
            dragRef.current = null;
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragRef.current = { x: e.clientX, y: e.clientY, start: offset };
          }}
          onPointerMove={(e) => {
            const d = dragRef.current;
            if (d) {
              applyOffset({
                x: d.start.x + e.clientX - d.x,
                y: d.start.y + e.clientY - d.y,
              });
            }
          }}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onWheel={(e) => {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 8 : -8;
            updateTransform(zoomPercent + delta, angle);
          }}
          ref={frameRef}
          style={{
            aspectRatio: ASPECT,
            maxWidth: round ? "250px" : "100%",
          }}
        >
          {round && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background:
                  "radial-gradient(circle closest-side at center, transparent 98.5%, rgba(0,0,0,0.65) 100%)",
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.2)",
              }}
            />
          )}
          {baseImg && (
            <img
              alt="Crop preview"
              className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
              draggable={false}
              src={src}
              style={{
                width: baseImg.width * scale,
                height: baseImg.height * scale,
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) rotate(${angle}deg)`,
              }}
            />
          )}
        </div>

        {/* Exact Size (Zoom) control */}
        <div className="mt-4 space-y-3">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <label htmlFor="crop-size-range">Size</label>
              <div className="flex items-center gap-1">
                <input
                  aria-label="Exact size percentage"
                  className={numberInputClass}
                  max={400}
                  min={100}
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    if (Number.isFinite(parsed)) {
                      updateTransform(parsed, angle);
                    }
                  }}
                  type="number"
                  value={zoomPercent}
                />
                <span className="w-3 text-xs opacity-70">%</span>
              </div>
            </div>
            <input
              className="w-full cursor-pointer accent-[#ff65ac]"
              id="crop-size-range"
              max="400"
              min="100"
              onChange={(e) => updateTransform(Number(e.target.value), angle)}
              step="1"
              type="range"
              value={zoomPercent}
            />
          </div>

          {/* Exact Angle (Rotation) control */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <label htmlFor="crop-angle-range">Angle</label>
              <div className="flex items-center gap-1">
                <input
                  aria-label="Exact angle in degrees"
                  className={numberInputClass}
                  max={180}
                  min={-180}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === "" || raw === "-") return;
                    const parsed = Number(raw);
                    if (Number.isFinite(parsed)) {
                      updateTransform(
                        zoomPercent,
                        Math.min(180, Math.max(-180, parsed)),
                      );
                    }
                  }}
                  type="number"
                  value={angle}
                />
                <span className="w-3 text-xs opacity-70">°</span>
              </div>
            </div>
            <input
              className="w-full cursor-pointer accent-[#ff65ac]"
              id="crop-angle-range"
              max="180"
              min="-180"
              onChange={(e) =>
                updateTransform(zoomPercent, Number(e.target.value))
              }
              step="1"
              type="range"
              value={angle}
            />
          </div>
        </div>

        {/* Quick 90-degree & Reset buttons */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <button
            className="flex h-8 cursor-pointer items-center gap-1 rounded-full border border-current/15 px-3 text-[11px] font-semibold transition hover:border-[#ff7fc0]"
            onClick={() => updateTransform(zoomPercent, angle - 90, { x: 0, y: 0 })}
            type="button"
          >
            <RotateCcw size={13} /> -90°
          </button>
          <button
            className="flex h-8 cursor-pointer items-center gap-1 rounded-full border border-current/15 px-3 text-[11px] font-semibold transition hover:border-[#ff7fc0]"
            onClick={() => updateTransform(zoomPercent, angle + 90, { x: 0, y: 0 })}
            type="button"
          >
            <RotateCw size={13} /> +90°
          </button>
          <button
            className="flex h-8 cursor-pointer items-center gap-1 rounded-full border border-current/15 px-3 text-[11px] font-semibold transition hover:border-[#ff7fc0]"
            onClick={handleReset}
            type="button"
          >
            <RefreshCw size={12} /> Reset
          </button>
        </div>

        {error && (
          <p className="mt-3 text-xs text-red-500" role="alert">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            className="h-10 cursor-pointer rounded-full border border-current/15 px-5 text-xs font-semibold transition hover:border-current/35"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="h-10 cursor-pointer rounded-full bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] px-6 text-xs font-bold text-[#171219] transition hover:opacity-95 disabled:opacity-60"
            disabled={!baseImg}
            onClick={handleConfirm}
            type="button"
          >
            Apply
          </button>
        </div>
      </section>
    </div>,
    document.body,
  );
}
