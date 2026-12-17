import { CalendarDays, MapPin, X } from "lucide-react";
import { EventAudienceBadge, EventCategoryBadge } from "./EventAudienceBadge";
import {
  getEventCapacity,
  getEventLocation,
  getEventParticipantCount,
  getEventSchedule,
} from "./eventUtils";

export default function EventPreviewCard({
  event,
  isDark,
  participantCount: participantCountOverride,
  isJoined,
  isOwner = false,
  isJoining = false,
  onClose,
  onSeeMore,
  onJoin,
}) {
  const participantCount =
    participantCountOverride ?? getEventParticipantCount(event);
  const capacity = getEventCapacity(event);
  const spotsLeft = Math.max(0, capacity - participantCount);

  const handleSeeMore = () => {
    onClose();
    onSeeMore(event);
  };

  const handleJoin = () => {
    onJoin(event);
  };

  return (
    <article
      className={`w-[280px] overflow-hidden rounded-2xl border p-4 font-sans shadow-2xl ${
        isDark
          ? "border-white/10 bg-[#11161d] text-white"
          : "border-gray-200 bg-white text-[#262626]"
      }`}
    >
      <div className="mb-2.5 flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          <EventCategoryBadge event={event} isDark={isDark} />
          <EventAudienceBadge event={event} isDark={isDark} />
        </div>
        <button
          aria-label="Close event preview"
          className="shrink-0 rounded-full p-1 text-current/60 transition hover:bg-black/5 hover:text-current dark:hover:bg-white/10"
          onClick={onClose}
          type="button"
        >
          <X size={15} />
        </button>
      </div>

      <h2 className="mb-3 text-base leading-tight font-bold break-words [overflow-wrap:anywhere]">
        {event.title}
      </h2>

      <div className="space-y-1.5 text-[11px]">
        <p className="flex min-w-0 items-start gap-2">
          <CalendarDays className="mt-0.5 shrink-0 text-[#ff65ac]" size={13} />
          <span className="min-w-0 break-words [overflow-wrap:anywhere]">
            {getEventSchedule(event)}
          </span>
        </p>
        <p className="flex min-w-0 items-start gap-2">
          <MapPin className="mt-0.5 shrink-0 text-[#ff65ac]" size={13} />
          <span className="line-clamp-2 min-w-0 break-words [overflow-wrap:anywhere]">
            {getEventLocation(event)}
          </span>
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
        <span className={isDark ? "text-white/60" : "text-gray-500"}>
          {participantCount} / {capacity} people
        </span>
        <span className="font-semibold">
          {spotsLeft} {spotsLeft === 1 ? "spot" : "spots"} left
        </span>
      </div>

      <div className="mt-3 flex gap-2">
        <button
          className={`h-9 flex-1 rounded-full text-xs font-semibold transition ${
            isDark
              ? "bg-[#202630] text-white hover:bg-[#2b3440]"
              : "bg-gray-100 text-[#262626] hover:bg-gray-200"
          }`}
          onClick={handleSeeMore}
          type="button"
        >
          See more
        </button>
        <button
          className="h-9 flex-1 rounded-full bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] text-xs font-semibold text-[#171717] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isOwner || isJoined || participantCount >= capacity || isJoining}
          onClick={handleJoin}
          type="button"
        >
          {isOwner
            ? "Your event"
            : isJoining
              ? "Joining..."
              : isJoined
                ? "Joined"
                : participantCount >= capacity
                  ? "Full"
                  : "Join"}
        </button>
      </div>
    </article>
  );
}
