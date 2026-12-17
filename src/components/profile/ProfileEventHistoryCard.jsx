import { useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import AllEventHistoryModal, {
  EventHistoryThumbnail,
} from "./AllEventHistoryModal";
import { formatEventHistory, filterEventsForViewer } from "./profileEventHistoryUtils";

const MAX_VISIBLE_EVENTS = 4;

export default function ProfileEventHistoryCard({
  events = [],
  isOwnProfile = true,
  memberKey = "me",
  username = "",
}) {
  const [openForMemberKey, setOpenForMemberKey] = useState(null);

  const adaptedEvents = useMemo(
    () =>
      filterEventsForViewer(
        formatEventHistory(events, { memberUsername: username }),
        { isOwnProfile },
      ),
    [events, isOwnProfile, username],
  );

  const recentEvents = adaptedEvents.slice(0, MAX_VISIBLE_EVENTS);
  const isModalOpen = openForMemberKey === memberKey && adaptedEvents.length > 0;

  return (
    <>
      <section
        aria-label="History of Events"
        className="rounded-[20px] bg-[linear-gradient(135deg,#FCEAF2_0%,#FDF2EA_100%)] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.10)] sm:p-[22px] dark:border dark:border-[#242333] dark:bg-none dark:bg-[#111118] dark:shadow-[0_16px_36px_rgba(0,0,0,0.42)]"
      >
        <div className="flex items-center justify-between gap-2.5">
          <h2 className="font-rubik text-[18px] font-bold tracking-[-0.01em] text-[#18181B] sm:text-[19px] dark:text-[#F5F5F7]">
            History of Events
          </h2>

          {adaptedEvents.length > 0 && (
            <button
              className="shrink-0 cursor-pointer rounded-full px-1 py-0.5 text-[11px] font-semibold text-[#A12661] transition hover:text-[#7E1B4B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:text-[#F472B6] dark:hover:text-[#F9A8D4]"
              onClick={() => setOpenForMemberKey(memberKey)}
              type="button"
            >
              View all →
            </button>
          )}
        </div>

        {recentEvents.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-3.5">
            {recentEvents.map((event) => {
              const subtitle = event.formattedDate
                ? `${event.roleLabel} · ${event.formattedDate}`
                : event.roleLabel;

              return (
                <li
                  className="flex items-center gap-3"
                  key={event.id}
                >
                  <EventHistoryThumbnail
                    alt={event.title}
                    className="size-[58px] rounded-xl"
                    iconSize={18}
                    photo={event.photo}
                    variant={event.roleLabel === "Created" ? "sparkles" : "calendar"}
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-rubik text-[13px] leading-[1.3] font-bold text-[#18181B] sm:text-[14px] dark:text-[#F5F5F7]">
                      {event.title}
                    </h3>
                    <p className="mt-0.5 truncate text-[11px] font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                      {subtitle}
                    </p>
                  </div>

                  {event.dayNumber && event.monthShort && (
                    <div className="flex w-8 shrink-0 flex-col items-center justify-center text-center">
                      <span className="font-rubik text-[17px] leading-none font-bold tracking-[-0.02em] text-[#18181B] sm:text-[18px] dark:text-[#F5F5F7]">
                        {event.dayNumber}
                      </span>
                      <span className="mt-0.5 text-[9px] leading-none font-semibold tracking-[0.06em] text-[#6B7280] uppercase dark:text-[#848699]">
                        {event.monthShort}
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-4 flex flex-col items-center rounded-xl border border-[#F3D7E6] bg-white/60 px-4 py-6 text-center dark:border-[#242333] dark:bg-[#171622]">
            <div
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-xl border border-[#F5CFE2] bg-[linear-gradient(135deg,#FFD6EA_0%,#FFE5D1_100%)] text-[#A12661] dark:border-[#3D3154] dark:bg-[linear-gradient(135deg,#351E3C_0%,#2B2240_100%)] dark:text-[#F472B6]"
            >
              <CalendarDays size={16} strokeWidth={1.9} />
            </div>
            <p className="mt-2.5 font-rubik text-[13px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
              No completed events yet
            </p>
            <p className="mt-1 max-w-[26ch] text-[11px] leading-[1.45] text-[#6B7280] dark:text-[#848699]">
              {isOwnProfile
                ? "Events you join or host will appear here."
                : "Completed events will appear here once they wrap up."}
            </p>
          </div>
        )}
      </section>

      <AllEventHistoryModal
        events={adaptedEvents}
        isOpen={isModalOpen}
        isOwnProfile={isOwnProfile}
        onClose={() => setOpenForMemberKey(null)}
        username={username}
      />
    </>
  );
}
