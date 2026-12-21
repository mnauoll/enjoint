import { MapPinOff } from "lucide-react";
import { getInterestLabel, normalizeInterests } from "../../data/interests";
import {
  getFacebookUrl,
  getInstagramUrl,
  getProfileHandle,
  normalizeFacebookHandle,
  normalizeInstagramHandle,
} from "../../data/profileStore";

function getInitials(name) {
  return (
    (name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

export default function ProfileIdentityCard({
  member,
  customization,
  isOwnProfile = true,
  isOnline: isOnlineProp,
  onEditProfile,
  actions = null,
}) {
  const username = (member?.username || member?.name || "Enjoint member").trim();
  const handle = getProfileHandle(username);
  const bio = typeof member?.bio === "string" ? member.bio.trim() : "";
  const rawInstagram =
    member?.instagramHandle || customization?.instagramHandle || "";
  const cleanInstagram = normalizeInstagramHandle(rawInstagram);
  const instagramUrl = getInstagramUrl(cleanInstagram);
  const rawFacebook = member?.facebookHandle || "";
  const cleanFacebook = normalizeFacebookHandle(rawFacebook);
  const facebookUrl = getFacebookUrl(cleanFacebook);
  const city = typeof member?.city === "string" ? member.city.trim() : "";
  const showLocation = Boolean(member?.showLocation);
  const isOnline =
    isOnlineProp !== undefined ? Boolean(isOnlineProp) : member?.isOnline !== false;
  const interests = normalizeInterests(member?.interests);

  const showPublicCity = showLocation && Boolean(city);
  const showHiddenLocationHint = isOwnProfile && !showLocation;
  const hasMetadata =
    Boolean(cleanInstagram) ||
    Boolean(cleanFacebook) ||
    showPublicCity ||
    showHiddenLocationHint;

  return (
    <section
      aria-label="Profile identity"
      className="relative flex h-full min-w-0 flex-col justify-between rounded-[20px] bg-white px-5 pt-5 pb-5 shadow-[0_10px_30px_rgba(0,0,0,0.10)] sm:px-6 sm:pt-5 sm:pb-6 dark:border dark:border-[#242333] dark:bg-[#111118] dark:shadow-[0_16px_36px_rgba(0,0,0,0.42)]"
    >
      <div className="min-w-0">
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-end sm:gap-4">
          <div className="relative -mt-[50px] shrink-0 self-start sm:-mt-[56px]">
            <div className="flex size-[88px] items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-gradient-to-br from-[#FF7FC0] to-[#FF813E] font-rubik text-2xl font-bold text-[#1A1A1A] shadow-[0_10px_24px_rgba(0,0,0,0.18)] sm:size-[112px] sm:text-3xl dark:border-[#111118]">
              {member?.photo ? (
                <img
                  alt={username}
                  className="size-full object-cover"
                  src={member.photo}
                />
              ) : (
                <span aria-hidden="true">{getInitials(username)}</span>
              )}
            </div>
            {isOnline && (
              <span
                aria-label="Online"
                className="absolute right-1 bottom-1 block size-3.5 rounded-full border-2 border-white bg-[#22C55E] sm:right-1.5 sm:bottom-1.5 sm:size-4 dark:border-[#111118]"
                title="Online"
              />
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-3 sm:pb-1.5">
            <div className="min-w-0">
              <h1 className="truncate font-rubik text-[22px] leading-[1.15] font-bold tracking-[-0.02em] text-[#18181B] sm:text-[27px] dark:text-[#F5F5F7]">
                {username}
              </h1>
              <p className="mt-0.5 truncate text-[12px] font-medium text-[#6B7280] dark:text-[#848699]">
                @{handle}
              </p>
            </div>

            {isOwnProfile ? (
              <button
                className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-5 text-[12px] font-semibold text-[#1A1A1A] shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
                onClick={onEditProfile}
                type="button"
              >
                Edit Profile
              </button>
            ) : (
              actions
            )}
          </div>
        </div>

        {bio ? (
          <p className="mt-4 max-w-full min-w-0 text-[13px] leading-[1.5] whitespace-pre-wrap break-words wrap-anywhere text-[#262626] dark:text-[#D4D4DF]">
            {bio}
          </p>
        ) : isOwnProfile ? (
          <p className="mt-4 max-w-full min-w-0 text-[12px] leading-[1.5] break-words wrap-anywhere text-[#777777] dark:text-[#848699]">
            Add a short bio in Settings to introduce yourself.
          </p>
        ) : null}
      </div>

      {(hasMetadata || interests.length > 0) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5">
          {cleanInstagram && (
            <a
              className="inline-flex h-9 max-w-full items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-[11px] font-semibold text-[#18181B] transition hover:border-[#FF7FC0] hover:text-[#A12661] dark:border-[#2E2D3E] dark:bg-[#161620] dark:text-[#F3F4F6] dark:hover:border-[#FF7FC0] dark:hover:text-[#F9A8D4]"
              href={instagramUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="shrink-0">Instagram</span>
              <span aria-hidden="true" className="shrink-0 text-[#9CA3AF] dark:text-[#6B7280]">
                ·
              </span>
              <span className="truncate">@{cleanInstagram}</span>
            </a>
          )}

          {cleanFacebook && (
            <a
              className="inline-flex h-9 max-w-full items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-[11px] font-semibold text-[#18181B] transition hover:border-[#FF7FC0] hover:text-[#A12661] dark:border-[#2E2D3E] dark:bg-[#161620] dark:text-[#F3F4F6] dark:hover:border-[#FF7FC0] dark:hover:text-[#F9A8D4]"
              href={facebookUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="shrink-0">Facebook</span>
              <span aria-hidden="true" className="shrink-0 text-[#9CA3AF] dark:text-[#6B7280]">
                ·
              </span>
              <span className="truncate">{cleanFacebook}</span>
            </a>
          )}

          {showPublicCity && (
            <span className="text-[12px] font-medium text-[#6B7280] dark:text-[#9CA3AF]">
              {city}
            </span>
          )}

          {showHiddenLocationHint && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F7F7F9] px-3 py-1 text-[11px] font-medium text-[#6B7280] dark:border-[#2E2D3E] dark:bg-[#1A1A26] dark:text-[#848699]"
              title="Your city is hidden from public view. Update this in Settings → Preferences and privacy."
            >
              <MapPinOff aria-hidden="true" className="size-3 shrink-0" />
              <span>Location hidden</span>
            </span>
          )}

          {interests.length > 0 && (
            <ul
              aria-label="Interests"
              className={`flex flex-wrap items-center gap-2 ${
                hasMetadata ? "sm:ml-auto" : ""
              }`}
            >
              {interests.map((interestId) => (
                <li key={interestId}>
                  <span className="inline-flex h-7 items-center rounded-full bg-[#FF7FC0] px-3 text-[11px] font-semibold text-[#1A1A1A] dark:border dark:border-[#5C2747] dark:bg-[#3A192D] dark:text-[#F9A8D4]">
                    {getInterestLabel(interestId)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
