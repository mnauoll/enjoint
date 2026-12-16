import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUp, Check, LoaderCircle, X } from "lucide-react";
import { compressBannerFile } from "../../data/imageCompression";
import { PRESET_BANNERS } from "../../data/profilePresets";

export default function BannerChooserModal({
  currentBanner,
  onClose,
  onSelectBanner,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isProcessing) {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProcessing, onClose]);

  const processFile = async (file) => {
    if (!file || isProcessing) return;
    setUploadError("");
    setIsProcessing(true);
    try {
      const compressedDataUrl = await compressBannerFile(file);
      onSelectBanner(compressedDataUrl);
      onClose();
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "This image could not be processed. Try another JPG or PNG.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleInputChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setIsDragging(false);
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      aria-labelledby="banner-chooser-title"
      aria-modal="true"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0F0F14]/55 p-4 backdrop-blur-[2px] dark:bg-black/72"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isProcessing) {
          onClose();
        }
      }}
      role="dialog"
    >
      <section className="max-h-[92vh] w-full max-w-[900px] overflow-y-auto rounded-3xl border border-black/6 bg-white p-6 text-[#18181B] shadow-[0_24px_64px_rgba(0,0,0,0.22)] sm:p-8 dark:border-[#262535] dark:bg-[#12121A] dark:text-[#F5F5F7] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              className="font-rubik text-[24px] leading-[1.25] font-bold tracking-[-0.015em] sm:text-[28px]"
              id="banner-chooser-title"
            >
              Make the first impression yours.
            </h2>
            <p className="mt-1.5 text-[14px] text-[#4B5563] dark:text-[#B4B4C2]">
              Upload a banner or choose one of the images below.
            </p>
          </div>
          <button
            aria-label="Close banner chooser"
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] transition hover:border-[#FF7FC0] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3D] dark:bg-[#1A1A24] dark:text-[#E5E7EB] dark:hover:border-[#FF7FC0] dark:hover:text-white"
            disabled={isProcessing}
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </header>

        <div
          className={`mt-6 flex min-h-[179px] flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-7 text-center transition ${
            isDragging
              ? "border-[#FF7FC0] bg-[#FFEAF5] ring-2 ring-[#FF7FC0]/30 dark:border-[#FF7FC0] dark:bg-[#2F2342]"
              : "border-[#F0C6DD] bg-[#FFF7FB] dark:border-[#463956] dark:bg-[#231C30]"
          }`}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <p className="font-rubik text-[18px] font-bold sm:text-[20px]">
            Drop a banner image here
          </p>
          <p className="mt-1.5 text-[13px] text-[#777777] dark:text-[#9CA3AF]">
            JPG or PNG · up to 15 MB · recommended 1600 × 500 px
          </p>
          <button
            className="mt-4 inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-6 text-[14px] font-semibold text-[#1A1A1A] shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] disabled:cursor-wait disabled:opacity-70"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            type="button"
          >
            {isProcessing ? (
              <>
                <LoaderCircle className="animate-spin" size={16} />
                <span>Optimizing image...</span>
              </>
            ) : (
              <>
                <ArrowUp size={15} strokeWidth={2.5} />
                <span>Upload image</span>
              </>
            )}
          </button>
          <input
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            className="sr-only"
            onChange={handleInputChange}
            ref={fileInputRef}
            type="file"
          />
          {uploadError && (
            <p
              className="mt-3 text-[13px] font-medium text-[#D62828] dark:text-rose-400"
              role="alert"
            >
              {uploadError}
            </p>
          )}
        </div>

        <div className="mt-6">
          <h3 className="text-[15px] font-bold">
            Or choose a ready-to-use image
          </h3>
          <div className="mt-3.5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {PRESET_BANNERS.map((preset) => {
              const isSelected = currentBanner === preset.url;
              return (
                <button
                  aria-pressed={isSelected}
                  className="group flex cursor-pointer flex-col text-left focus-visible:outline-none"
                  disabled={isProcessing}
                  key={preset.id}
                  onClick={() => {
                    onSelectBanner(preset.url);
                    onClose();
                  }}
                  type="button"
                >
                  <span
                    className={`relative block h-[154px] w-full overflow-hidden rounded-2xl border-2 transition ${
                      isSelected
                        ? "border-[#FF7FC0] ring-2 ring-[#FF7FC0]/35"
                        : "border-transparent group-hover:border-[#FF7FC0]/80 group-focus-visible:border-[#FF7FC0]"
                    }`}
                  >
                    <img
                      alt={preset.label}
                      className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.02]"
                      src={preset.url}
                    />
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-[#FF7FC0] text-[#1A1A1A] shadow-md"
                      >
                        <Check size={15} strokeWidth={2.75} />
                      </span>
                    )}
                  </span>
                  <span className="mt-2.5 text-[14px] font-semibold text-[#18181B] dark:text-[#F5F5F7]">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-6 text-[14px] font-semibold text-[#18181B] transition hover:border-[#FF7FC0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3E] dark:bg-[#161620] dark:text-[#F3F4F6] dark:hover:border-[#FF7FC0]"
            disabled={isProcessing}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <p className="text-[12px] text-[#777777] dark:text-[#848699]">
            You’ll preview your choice before saving.
          </p>
        </footer>
      </section>
    </div>,
    document.body,
  );
}
