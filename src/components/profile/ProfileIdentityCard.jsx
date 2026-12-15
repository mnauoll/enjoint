import { MapPinOff } from "lucide-react";
import { getInterestLabel, normalizeInterests } from "../../data/interests";
import {
  getInstagramUrl,
  getProfileHandle,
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
  const city = typeof member?.city === "string" ? member.city.trim() : "";
  const showLocation = Boolean(member?.showLocation);
  const isOnline =
    isOnlineProp !== undefined ? Boolean(isOnlineProp) : member?.isOnline !== false;
  const interests = normalizeInterests(member?.interests);

  const showPublicCity = showLocation && Boolean(city);
  const showHiddenLocationHint = isOwnProfile && !showLocation;
  const hasMetadata =
    Boolean(cleanInstagram) || showPublicCity || showHiddenLocationHint;

  return (
    <section
      aria-label="Profile identity"
      className="relative flex h-full flex-col justify-between rounded-3xl bg-white px-6 pt-6 pb-7 shadow-[0_10px_30px_rgba(0,0,0,0.10)] sm:px-8 sm:pt-7 sm:pb-7 dark:border dark:border-[#242333] dark:bg-[#111118] dark:shadow-[0_16px_36px_rgba(0,0,0,0.42)]"
    >
      <div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-7">
          <div className="relative -mt-[74px] shrink-0 self-start sm:-mt-[82px]">
            <div className="flex size-[120px] items-center justify-center overflow-hidden rounded-full border-[4px] border-white bg-gradient-to-br from-[#FF7FC0] to-[#FF813E] font-rubik text-3xl font-bold text-[#1A1A1A] shadow-[0_10px_24px_rgba(0,0,0,0.18)] sm:size-[168px] sm:text-5xl dark:border-[#111118]">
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
                className="absolute right-1.5 bottom-1.5 block size-5 rounded-full border-[3px] border-white bg-[#22C55E] sm:right-2.5 sm:bottom-2.5 sm:size-6 dark:border-[#111118]"
                title="Online"
              />
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-4 sm:pb-2">
            <div className="min-w-0">
              <h1 className="truncate font-rubik text-[28px] leading-[1.15] font-bold tracking-[-0.02em] text-[#18181B] sm:text-[34px] dark:text-[#F5F5F7]">
                {username}
              </h1>
              <p className="mt-1 truncate text-[15px] font-medium text-[#6B7280] dark:text-[#848699]">
                @{handle}
              </p>
            </div>

            {isOwnProfile ? (
              <button
                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-6 text-[14px] font-semibold text-[#1A1A1A] shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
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
          <p className="mt-5 text-[15px] leading-[1.5] text-[#262626] dark:text-[#D4D4DF]">
            {bio}
          </p>
        ) : isOwnProfile ? (
          <p className="mt-5 text-[14px] leading-[1.5] text-[#777777] dark:text-[#848699]">
            Add a short bio in Settings to introduce yourself.
          </p>
        ) : null}
      </div>

      {(hasMetadata || interests.length > 0) && (
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          {cleanInstagram && (
            <a
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-5 text-[13px] font-semibold text-[#18181B] transition hover:border-[#FF7FC0] hover:text-[#A12661] dark:border-[#2E2D3E] dark:bg-[#161620] dark:text-[#F3F4F6] dark:hover:border-[#FF7FC0] dark:hover:text-[#F9A8D4]"
              href={instagramUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span>Instagram</span>
              <span aria-hidden="true" className="text-[#9CA3AF] dark:text-[#6B7280]">
                ·
              </span>
              <span>@{cleanInstagram}</span>
            </a>
          )}

          {showPublicCity && (
            <span className="text-[14px] font-medium text-[#6B7280] dark:text-[#9CA3AF]">
              {city}
            </span>
          )}

          {showHiddenLocationHint && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F7F7F9] px-3.5 py-1.5 text-[12px] font-medium text-[#6B7280] dark:border-[#2E2D3E] dark:bg-[#1A1A26] dark:text-[#848699]"
              title="Your city is hidden from public view. Update this in Settings → Preferences and privacy."
            >
              <MapPinOff aria-hidden="true" className="size-3.5 shrink-0" />
              <span>Location hidden</span>
            </span>
          )}

          {interests.length > 0 && (
            <ul
              aria-label="Interests"
              className={`flex flex-wrap items-center gap-2.5 ${
                hasMetadata ? "sm:ml-auto" : ""
              }`}
            >
              {interests.map((interestId) => (
                <li key={interestId}>
                  <span className="inline-flex h-9 items-center rounded-full bg-[#FF7FC0] px-4 text-[13px] font-semibold text-[#1A1A1A] dark:border dark:border-[#5C2747] dark:bg-[#3A192D] dark:text-[#F9A8D4]">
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
