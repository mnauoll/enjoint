import { useMemo, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCcw, RotateCw, X } from "lucide-react";

const MAX_BYTES = 1024 * 1024;

function clampOffset(offset, imgW, imgH, frameW, frameH, scale) {
  const maxX = Math.max(0, (imgW * scale - frameW) / 2);
  const maxY = Math.max(0, (imgH * scale - frameH) / 2);
  return {
    x: Math.min(maxX, Math.max(-maxX, offset.x)),
    y: Math.min(maxY, Math.max(-maxY, offset.y)),
  };
}

export default function ImageCropDialog({
  src,
  isDark,
  onCancel,
  onConfirm,
  aspect: ASPECT = 16 / 9,
  outputWidth: OUTPUT_WIDTH = 1280,
  round = false,
  title = "Adjust event photo",
  maxChars = MAX_BYTES / 0.75,
}) {
  const frameRef = useRef(null);
  const dragRef = useRef(null);
  const [baseImg, setBaseImg] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [frame, setFrame] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    const image = new Image();
    image.onload = () => setBaseImg(image);
    image.onerror = () => setError("This image could not be loaded.");
    image.src = src;
  }, [src]);

  const rotated = useMemo(() => {
    if (!baseImg) return null;
    const swap = rotation % 180 !== 0;
    const canvas = document.createElement("canvas");
    canvas.width = swap ? baseImg.height : baseImg.width;
    canvas.height = swap ? baseImg.width : baseImg.height;
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(baseImg, -baseImg.width / 2, -baseImg.height / 2);
    return { el: canvas, url: canvas.toDataURL("image/png") };
  }, [baseImg, rotation]);
  const img = rotated?.el ?? null;

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return undefined;
    const measure = () => setFrame({ w: node.clientWidth, h: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const coverScale = img && frame.w ? Math.max(frame.w / img.width, frame.h / img.height) : 1;
  const scale = coverScale * zoom;

  const applyOffset = (next, nextScale = scale) =>
    img && setOffset(clampOffset(next, img.width, img.height, frame.w, frame.h, nextScale));

  const handleZoom = (value) => {
    setZoom(value);
    applyOffset(offset, coverScale * value);
  };

  const handleConfirm = async () => {
    if (!img) return;
    // Visible region of the source image, in source pixels.
    const sw = frame.w / scale;
    const sh = frame.h / scale;
    const sx = img.width / 2 - offset.x / scale - sw / 2;
    const sy = img.height / 2 - offset.y / scale - sh / 2;
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(OUTPUT_WIDTH, Math.round(sw));
    canvas.height = Math.round(canvas.width / ASPECT);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

    const full = canvas;
    for (let shrink = 1; shrink >= 0.4; shrink -= 0.15) {
      const out = document.createElement("canvas");
      out.width = Math.round(full.width * shrink);
      out.height = Math.round(full.height * shrink);
      out.getContext("2d").drawImage(full, 0, 0, out.width, out.height);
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

  return createPortal(
    <div
      aria-labelledby="crop-image-title"
      aria-modal="true"
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
    >
      <section
        className={`w-full ${round ? "max-w-sm" : "max-w-md"} rounded-2xl border p-5 shadow-2xl ${
          isDark ? "border-[#29313b] bg-[#11161d] text-white" : "border-gray-200 bg-white text-[#262626]"
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold" id="crop-image-title">{title}</h2>
          <button aria-label="Cancel cropping" className="rounded-full p-1.5 opacity-70 hover:opacity-100" onClick={onCancel} type="button">
            <X size={18} />
          </button>
        </div>
        <p className="mb-3 text-xs opacity-70">Drag to move the image and use the slider to zoom. The visible area will be saved.</p>
        <div
          className="relative w-full cursor-grab touch-none select-none overflow-hidden rounded-xl bg-black active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragRef.current = { x: e.clientX, y: e.clientY, start: offset };
          }}
          onPointerMove={(e) => {
            const d = dragRef.current;
            if (d) applyOffset({ x: d.start.x + e.clientX - d.x, y: d.start.y + e.clientY - d.y });
          }}
          onPointerUp={() => { dragRef.current = null; }}
          onPointerCancel={() => { dragRef.current = null; }}
          ref={frameRef}
          style={{ aspectRatio: ASPECT }}
        >
          {round && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
              style={{ background: "radial-gradient(circle closest-side at center, transparent 99%, rgba(0,0,0,0.6) 100%)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.15)" }}
            />
          )}
          {img && (
            <img
              alt="Crop preview"
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
              draggable={false}
              src={rotated.url}
              style={{
                width: img.width * scale,
                height: img.height * scale,
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }}
            />
          )}
        </div>
        <div className="mt-4 flex items-center justify-center gap-2">
          <button className="flex h-8 items-center gap-1 rounded-full border border-current/15 px-3 text-[11px] font-semibold" onClick={() => { setRotation((r) => (r + 270) % 360); setOffset({ x: 0, y: 0 }); }} type="button">
            <RotateCcw size={13} /> Rotate left
          </button>
          <button className="flex h-8 items-center gap-1 rounded-full border border-current/15 px-3 text-[11px] font-semibold" onClick={() => { setRotation((r) => (r + 90) % 360); setOffset({ x: 0, y: 0 }); }} type="button">
            <RotateCw size={13} /> Rotate right
          </button>
        </div>
        <label className="mt-4 flex items-center gap-3 text-xs font-medium">
          Zoom
          <input
            className="flex-1 accent-[#ff65ac]"
            max="4"
            min="1"
            onChange={(e) => handleZoom(Number(e.target.value))}
            step="0.01"
            type="range"
            value={zoom}
          />
        </label>
        {error && <p className="mt-3 text-xs text-red-500" role="alert">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button className="h-10 rounded-full border border-current/15 px-5 text-xs font-semibold" onClick={onCancel} type="button">
            Cancel
          </button>
          <button
            className="h-10 rounded-full bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] px-5 text-xs font-bold text-[#171219] disabled:opacity-60"
            disabled={!img}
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
