import { Check } from "lucide-react";
import StampArtwork from "./StampArtwork";

export default function ProfileStampsCard({
  receivedStamps = [],
  isOwnProfile = true,
  hasPersonalStamp = false,
  hasGiven = false,
  onOpenHistory,
  onOpenCreateStamp,
  onGiveStamp,
  onRemoveStamp,
  onGiverClick,
}) {
  const totalCount = receivedStamps.length;
  const recentStamps = receivedStamps.slice(0, 3);
  const countLabel = `${totalCount} positive ${totalCount === 1 ? "stamp" : "stamps"}`;

  return (
    <section
      aria-label="Stamps"
      className="flex h-full min-h-[208px] flex-col justify-between rounded-[20px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.10)] sm:p-[22px] dark:border dark:border-[#242333] dark:bg-[#111118] dark:shadow-[0_16px_36px_rgba(0,0,0,0.42)]"
    >
      <div>
        <div className="flex items-baseline justify-between gap-2.5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h2 className="font-rubik text-[18px] font-bold text-[#18181B] sm:text-[19px] dark:text-[#F5F5F7]">
              Stamps
            </h2>
            <span className="text-[11px] font-medium text-[#777777] dark:text-[#848699]">
              {countLabel}
            </span>
          </div>

          <button
            className="shrink-0 cursor-pointer text-[11px] font-semibold text-[#A12661] transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:text-[#F472B6]"
            onClick={onOpenHistory}
            type="button"
          >
            View all →
          </button>
        </div>

        {recentStamps.length > 0 ? (
          <ul
            aria-label="Recent received stamps"
            className="mt-3.5 grid grid-cols-3 gap-2.5"
          >
            {recentStamps.map((stamp) => {
              const attribution = `by @${stamp.giverHandle}`;
              return (
                <li
                  className="flex min-w-0 flex-col items-center text-center"
                  key={stamp.id}
                >
                  <StampArtwork design={stamp.design} size={60} />
                  {onGiverClick ? (
                    <button
                      className="mt-1.5 max-w-full cursor-pointer truncate text-[10px] font-semibold text-[#262626] transition hover:text-[#A12661] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:text-[#D4D4DF] dark:hover:text-[#F472B6]"
                      onClick={() => onGiverClick(stamp)}
                      title={`View ${stamp.giverUsername}'s profile`}
                      type="button"
                    >
                      {attribution}
                    </button>
                  ) : (
                    <span
                      className="mt-1.5 max-w-full truncate text-[10px] font-semibold text-[#262626] dark:text-[#D4D4DF]"
                      title={attribution}
                    >
                      {attribution}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="my-4 rounded-xl border border-dashed border-[#EFEFF4] bg-[#FAFAFC] px-3.5 py-4 text-center dark:border-[#2B283A] dark:bg-[#181722]">
            <p className="text-[12px] font-medium text-[#4B5563] dark:text-[#B4B4C2]">
              No stamps received yet.
            </p>
            <p className="mt-0.5 text-[11px] text-[#777777] dark:text-[#848699]">
              {isOwnProfile
                ? "Design your personal stamp to share with people you meet."
                : "Be the first to leave a positive stamp."}
            </p>
          </div>
        )}
      </div>

      <div className="mt-4">
        {isOwnProfile ? (
          <button
            className="inline-flex h-8 w-full cursor-pointer items-center justify-center rounded-full border border-[#B5467A] bg-white px-4 text-[11px] font-semibold text-[#A12661] transition hover:bg-[#FDF2F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#6E2F54] dark:bg-[#1B1220] dark:text-[#F472B6] dark:hover:bg-[#2A1526]"
            onClick={onOpenCreateStamp}
            type="button"
          >
            {hasPersonalStamp ? "Customize your stamp" : "+ Create custom stamp"}
          </button>
        ) : hasGiven ? (
          <div className="flex items-center gap-2">
            <div className="inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F4F4F6] px-3 text-[11px] font-semibold text-[#6B7280] dark:border-[#2A2838] dark:bg-[#171620] dark:text-[#848699]">
              <Check aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.5} />
              <span className="truncate">Stamp given</span>
            </div>
            {onRemoveStamp && (
              <button
                aria-label="Remove your stamp"
                className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-3.5 text-[11px] font-semibold text-[#6B7280] transition hover:border-[#E11D48]/35 hover:bg-[#FFF1F2] hover:text-[#BE123C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#2A2838] dark:bg-[#1A1A24] dark:text-[#B4B4C2] dark:hover:border-[#FB7185]/40 dark:hover:bg-[#2A131C] dark:hover:text-[#FDA4AF]"
                onClick={onRemoveStamp}
                type="button"
              >
                Remove
              </button>
            )}
          </div>
        ) : (
          <button
            className="inline-flex h-8 w-full cursor-pointer items-center justify-center rounded-full border border-[#B5467A] bg-white px-4 text-[11px] font-semibold text-[#A12661] transition hover:bg-[#FDF2F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#6E2F54] dark:bg-[#1B1220] dark:text-[#F472B6] dark:hover:bg-[#2A1526] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!onGiveStamp}
            onClick={onGiveStamp}
            type="button"
          >
            + Give a Stamp
          </button>
        )}
      </div>
    </section>
  );
}
