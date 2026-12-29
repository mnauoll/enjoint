import { useRef, useState } from "react";
import { validateBannerFile, MAX_BANNER_DATA_URL_LENGTH } from "../../data/imageCompression";
import ImageCropDialog from "../events/ImageCropDialog";
import { DEFAULT_BANNER_URL } from "../../data/profilePresets";

export default function ProfileAppearanceCard({
  bannerUrl,
  onBannerError,
  onOpenBannerChooser,
  onSelectBanner,
}) {
  const fileInputRef = useRef(null);
  const [failedBannerUrl, setFailedBannerUrl] = useState("");
  const [cropSource, setCropSource] = useState(null);

  const displayedBanner =
    !bannerUrl || failedBannerUrl === bannerUrl
      ? DEFAULT_BANNER_URL
      : bannerUrl;

  const handleDirectUpload = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validation = validateBannerFile(file);
    if (!validation.valid) {
      onBannerError?.(validation.error);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCropSource(String(reader.result));
    reader.onerror = () => onBannerError?.("This banner image could not be read.");
    reader.readAsDataURL(file);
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
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-5 text-[13px] font-semibold text-[#1A1A1A] shadow-xs transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
            onClick={() => fileInputRef.current?.click()}
            type="button"
          >
            Upload banner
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
            onClick={onOpenBannerChooser}
            type="button"
          >
            Choose image
          </button>
        </div>
      </div>
      {cropSource && (
        <ImageCropDialog
          aspect={1600 / 500}
          maxChars={MAX_BANNER_DATA_URL_LENGTH}
          onCancel={() => setCropSource(null)}
          onConfirm={(dataUrl) => {
            onSelectBanner(dataUrl);
            setCropSource(null);
          }}
          outputWidth={1280}
          src={cropSource}
          title="Adjust profile banner"
        />
      )}
    </section>
  );
}
