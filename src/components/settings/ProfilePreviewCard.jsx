import { useState } from "react";
import { UserRound } from "lucide-react";
import {
  DEFAULT_BANNER_URL,
  DEFAULT_CANVAS_COLOR,
} from "../../data/profilePresets";
import { getContrastTextColor, normalizeHex } from "../../utils/colorUtils";

export default function ProfilePreviewCard({
  avatarUrl,
  bannerUrl,
  bio,
  canvasColor,
  onOpenColorPicker,
  username,
}) {
  const [failedBannerUrl, setFailedBannerUrl] = useState("");

  const safeColor = normalizeHex(canvasColor, DEFAULT_CANVAS_COLOR);
  const contrastText = getContrastTextColor(safeColor);
  const displayedBanner =
    !bannerUrl || failedBannerUrl === bannerUrl
      ? DEFAULT_BANNER_URL
      : bannerUrl;
  const displayUsername = (username || "").trim() || "Your username";
  const displayBio = (bio || "").trim();

  return (
    <section
      aria-label="Your profile preview"
      className="min-w-0 overflow-hidden rounded-3xl border border-[#ECEEF2] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] sm:p-6 lg:sticky lg:top-[96px] dark:border-[#242333] dark:bg-[#111118] dark:shadow-none"
    >
      <h2 className="font-rubik text-[18px] font-bold text-[#18181B] sm:text-[20px] dark:text-[#F5F5F7]">
        Your profile preview
      </h2>

      <div
        className="mt-4 overflow-hidden rounded-2xl border border-black/8 shadow-xs transition-colors duration-150 dark:border-white/10"
        style={{ backgroundColor: safeColor }}
      >
        <div className="h-[112px] w-full overflow-hidden bg-[#1F1B1A]">
          <img
            alt=""
            className="h-full w-full object-cover object-center"
            onError={() => {
              if (displayedBanner !== DEFAULT_BANNER_URL) {
                setFailedBannerUrl(displayedBanner);
              }
            }}
            src={displayedBanner}
          />
        </div>

        <div
          className="px-4 pt-0 pb-4 transition-colors duration-150"
          style={{ color: contrastText }}
        >
          <div className="-mt-6 mb-2.5 flex items-end gap-2.5">
            <div
              className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] bg-gradient-to-br from-[#ffd4b5] to-[#e87665] text-[#59362e] shadow-sm"
              style={{ borderColor: safeColor }}
            >
              {avatarUrl ? (
                <img
                  alt={displayUsername}
                  className="size-full object-cover"
                  src={avatarUrl}
                />
              ) : (
                <UserRound size={22} />
              )}
            </div>
          </div>

          <p className="truncate font-rubik text-[16px] leading-snug font-bold">
            {displayUsername}
          </p>

          {displayBio && (
            <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed opacity-85">
              {displayBio}
            </p>
          )}

          <button
            className="mt-3.5 inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white px-5 text-[13px] font-semibold text-[#18181B] shadow-xs transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
            onClick={onOpenColorPicker}
            type="button"
          >
            Custom color...
          </button>
        </div>
      </div>

      <p className="mt-3 text-[12px] text-[#777777] dark:text-[#848699]">
        Changes appear on your profile after you save.
      </p>
    </section>
  );
}
