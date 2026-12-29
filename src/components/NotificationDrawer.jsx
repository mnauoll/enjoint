import { CalendarCheck, Check, SlidersHorizontal, UserMinus, UserPlus, UserRound, Users, X } from "lucide-react";
import { StylishScrollbarTrack } from "./ui/StylishScroll";
import { useStylishScroll } from "./ui/useStylishScroll";

const ICONS = {
  account: UserRound,
  settings: SlidersHorizontal,
  "event-created": CalendarCheck,
  "event-updated": CalendarCheck,
  "event-join": Users,
  "event-leave": UserMinus,
  "friend-request": UserPlus,
  "friend-accepted": Check,
  "friend-declined": X,
};

export default function NotificationDrawer({
  open,
  panelRef,
  items,
  isLoading,
  onAcceptRequest,
  onDeclineRequest,
}) {
  const scroll = useStylishScroll({ watch: items.length });

  return (
    <div
      id="notifications-panel"
      ref={panelRef}
      aria-hidden={!open}
      inert={open ? undefined : true}
      className={`fixed top-[84px] right-5 z-20 w-[280px] max-w-[calc(100vw-2.5rem)] origin-top-right transition duration-300 ease-out max-[640px]:hidden ${
        open
          ? "translate-x-0 opacity-100"
          : "pointer-events-none translate-x-8 opacity-0"
      }`}
    >
      <section
        aria-label="Notifications"
        className="overflow-hidden rounded-2xl border border-gray-200 bg-white/95 text-[#262626] shadow-2xl backdrop-blur-md dark:border-white/10 dark:bg-[#11161D]/95 dark:text-white"
      >
        <header className="border-b border-gray-100 px-4 py-3 dark:border-white/10">
          <h2 className="text-sm font-semibold">Notifications</h2>
        </header>
        {isLoading && items.length === 0 ? (
          <p className="px-4 py-6 text-xs text-gray-500 dark:text-white/60">Loading notifications...</p>
        ) : items.length === 0 ? (
          <p className="px-4 py-6 text-xs leading-relaxed text-gray-500 dark:text-white/60">
            Account and settings changes, events you create or edit, people who join or leave your events, and friend requests show up here.
          </p>
        ) : (
          <div className="relative">
            <ul
              ref={scroll.setScrollerRef}
              onScroll={scroll.updateScrollState}
              className="no-scrollbar max-h-64 overflow-y-auto py-1 pr-2"
            >
              {items.map((item) => {
                const Icon = ICONS[item.kind] || CalendarCheck;
                return (
                  <li
                    className="flex items-start gap-3 px-4 py-2.5"
                    key={item.id}
                  >
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#ff7fc0]/15 text-[#ad316b] dark:text-[#ff7fc0]">
                      <Icon className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold leading-snug">{item.title}</span>
                      {item.detail && (
                        <span className="mt-0.5 block text-[10px] leading-snug text-gray-500 dark:text-white/55">
                          {item.detail}
                        </span>
                      )}
                      {item.kind === "friend-request" && item.requestStatus === "pending" && (
                        <span className="mt-2 flex gap-2">
                          <button
                            className="h-7 rounded-full bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] px-3 text-[10px] font-semibold text-[#171219]"
                            onClick={() => onAcceptRequest?.(item)}
                            type="button"
                          >
                            Accept
                          </button>
                          <button
                            className="h-7 rounded-full border border-current/20 px-3 text-[10px] font-semibold"
                            onClick={() => onDeclineRequest?.(item)}
                            type="button"
                          >
                            Decline
                          </button>
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            <StylishScrollbarTrack
              scroll={scroll}
              className="absolute top-2 right-1.5 bottom-2"
            />
          </div>
        )}
      </section>
    </div>
  );
}
