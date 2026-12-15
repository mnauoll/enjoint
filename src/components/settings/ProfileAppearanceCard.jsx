import { useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { DEFAULT_BANNER_URL } from "../../data/profilePresets";
import { compressBannerFile } from "../../utils/imageCompression";

export default function ProfileAppearanceCard({
  bannerUrl,
  onBannerError,
  onOpenBannerChooser,
  onSelectBanner,
}) {
  const fileInputRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [failedBannerUrl, setFailedBannerUrl] = useState("");

  const displayedBanner =
    !bannerUrl || failedBannerUrl === bannerUrl
      ? DEFAULT_BANNER_URL
      : bannerUrl;

  const handleDirectUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || isProcessing) return;

    setIsProcessing(true);
    try {
      const compressedDataUrl = await compressBannerFile(file);
      onSelectBanner(compressedDataUrl);
    } catch (error) {
      onBannerError?.(
        error instanceof Error
          ? error.message
          : "This banner image could not be processed.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <section className="rounded-3xl border border-[#ECEEF2] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] sm:p-6 dark:border-[#242333] dark:bg-[#111118] dark:shadow-none">
      <h2 className="font-rubik text-[18px] font-bold text-[#18181B] sm:text-[20px] dark:text-[#F5F5F7]">
        Profile appearance
      </h2>
      <p className="mt-1.5 text-[13px] text-[#777777] dark:text-[#848699]">
        Make your profile feel like your own little corner of the platform.
      </p>

      <div className="relative mt-4 h-[168px] w-full overflow-hidden rounded-2xl bg-[#241c1a]">
        <img
          alt="Profile banner preview"
          className="h-full w-full object-cover object-center"
          onError={() => {
            if (displayedBanner !== DEFAULT_BANNER_URL) {
              setFailedBannerUrl(displayedBanner);
            }
          }}
          src={displayedBanner}
        />
        {isProcessing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-[1px]">
            <span className="inline-flex items-center gap-2 rounded-full bg-black/75 px-4 py-2 text-[13px] font-medium text-white">
              <LoaderCircle className="animate-spin" size={15} />
              Optimizing banner...
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
            Profile banner
          </p>
          <p className="mt-0.5 text-[12px] text-[#777777] dark:text-[#848699]">
            JPG or PNG · up to 15 MB · recommended 1600 × 500 px
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-5 text-[13px] font-semibold text-[#1A1A1A] shadow-xs transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] disabled:cursor-wait disabled:opacity-70"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            type="button"
          >
            {isProcessing ? "Uploading..." : "Upload banner"}
          </button>
          <input
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            className="sr-only"
            onChange={handleDirectUpload}
            ref={fileInputRef}
            type="file"
          />
          <button
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-5 text-[13px] font-semibold text-[#18181B] transition hover:border-[#FF7FC0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2E2D3E] dark:bg-[#161620] dark:text-[#F3F4F6] dark:hover:border-[#FF7FC0]"
            disabled={isProcessing}
            onClick={onOpenBannerChooser}
            type="button"
          >
            Choose image
          </button>
        </div>
      </div>
    </section>
  );
}
