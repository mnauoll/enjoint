import { useState } from "react";
import {
  Bookmark,
  CalendarDays,
  MapPin,
  Users,
  X,
} from "lucide-react";
import {
  EventAudienceBadge,
  EventCategoryBadge,
  EventCategoryIcon,
  LgbtFriendlyHelpIcon,
} from "./EventAudienceBadge";
import EventParticipantsList from "./EventParticipantsList";
import { StylishScrollbarTrack } from "../ui/StylishScroll";
import { useStylishScroll } from "../ui/useStylishScroll";
import {
  EVENT_AUDIENCE,
  getEventAudience,
  getEventAudienceLabel,
  getEventCapacity,
  getEventCategoryLabel,
  getEventLocation,
  getEventSchedule,
  truncateEventText,
} from "./eventUtils";

export default function EventDetailsPanel({
  accessToken,
  event,
  isDark,
  isJoining,
  isOwner,
  participantCount,
  isJoined,
  onClose,
  onJoin,
  onOpenProfile,
}) {
  const [isSaved, setIsSaved] = useState(false);
  const [expandedCommentsEventId, setExpandedCommentsEventId] = useState(null);
  const detailsScroll = useStylishScroll({
    watch: `${event.id}-${expandedCommentsEventId}-${participantCount}`,
  });
  const capacity = getEventCapacity(event);
  const host = event.host || "Event host";
  const categoryLabel = getEventCategoryLabel(event);
  const audience = getEventAudience(event);
  const audienceLabel = getEventAudienceLabel(event);
  const spotsLeft = Math.max(0, capacity - participantCount);
  const description =
    event.description ||
    "Join this event to meet new people and enjoy a good time together.";
  const commentsPreview = truncateEventText(event.comments);
  const isCommentsExpanded = expandedCommentsEventId === event.id;
  const canJoin = !isOwner && !isJoined && participantCount < capacity;

  return (
    <aside
      aria-label="Event details"
      className={`fixed inset-y-3 right-3 z-40 flex w-[360px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-3xl border font-sans shadow-2xl ${isDark
          ? "border-white/10 bg-[#11161d] text-white"
          : "border-gray-200 bg-white text-[#262626]"
        }`}
    >
      <div className="flex items-center justify-between px-4 pt-4">
        <span className={`text-xs ${isDark ? "text-white/55" : "text-gray-500"}`}>
          Event details
        </span>
        <div className="flex items-center gap-2">
          <button
            aria-label={isSaved ? "Remove bookmark" : "Bookmark event"}
            aria-pressed={isSaved}
            className={`rounded-full p-1.5 transition hover:bg-black/5 dark:hover:bg-white/10 ${isSaved ? "text-[#ff65ac]" : "text-current/70"
              }`}
            onClick={() => setIsSaved((saved) => !saved)}
            type="button"
          >
            <Bookmark fill={isSaved ? "currentColor" : "none"} size={16} />
          </button>
          <button
            aria-label="Close event details"
            className="rounded-full p-1.5 text-current/70 transition hover:bg-black/5 dark:hover:bg-white/10"
            onClick={onClose}
            type="button"
          >
            <X size={17} />
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={detailsScroll.setScrollerRef}
          onScroll={detailsScroll.updateScrollState}
          className="no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pb-4"
        >
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <EventCategoryBadge event={event} isDark={isDark} />
            <EventAudienceBadge event={event} isDark={isDark} />
          </div>
          <h2 className="mt-2.5 text-xl leading-tight font-bold break-words [overflow-wrap:anywhere]">
            {event.title}
          </h2>

          <p
            className={`mt-3 text-xs break-words [overflow-wrap:anywhere] ${isDark ? "text-white/60" : "text-gray-500"
              }`}
          >
            Hosted by{" "}
            {onOpenProfile && host !== "Event host" ? (
              <button
                className="cursor-pointer text-left font-semibold text-current underline-offset-2 transition hover:text-[#ff65ac] hover:underline"
                onClick={() => onOpenProfile({ username: host, name: host })}
                type="button"
              >
                {host}
              </button>
            ) : (
              <span className="font-semibold text-current">{host}</span>
            )}
          </p>

          <div
            className={`mt-4 space-y-3 rounded-2xl p-3 text-xs ${isDark ? "bg-[#202630]" : "bg-gray-100"
              }`}
          >
            <div className="flex items-start gap-2.5">
              <CalendarDays className="mt-0.5 shrink-0 text-[#ff65ac]" size={15} />
              <div className="min-w-0">
                <p className="font-semibold break-words [overflow-wrap:anywhere]">
                  {getEventSchedule(event)}
                </p>
                <p className={`mt-1 text-[10px] ${isDark ? "text-white/55" : "text-gray-500"}`}>
                  Local time
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 shrink-0 text-[#ff65ac]" size={15} />
              <div className="min-w-0">
                <p className="font-semibold break-words [overflow-wrap:anywhere]">
                  {getEventLocation(event)}
                </p>
                {event.city && event.address && (
                  <p
                    className={`mt-1 text-[10px] break-words [overflow-wrap:anywhere] ${isDark ? "text-white/55" : "text-gray-500"
                      }`}
                  >
                    {event.city}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <EventCategoryIcon
                aria-hidden="true"
                category={categoryLabel}
                className="mt-0.5 shrink-0 text-[#ff65ac]"
                size={15}
              />
              <div className="min-w-0">
                <p className="font-semibold break-words [overflow-wrap:anywhere]">
                  {categoryLabel}
                </p>
                <p className={`mt-1 text-[10px] ${isDark ? "text-white/55" : "text-gray-500"}`}>
                  Event category
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Users className="shrink-0 text-[#ff65ac]" size={15} />
              <span>
                {participantCount} / {capacity} people
              </span>
              <span className="inline-flex items-center gap-1 font-semibold">
                <span>· {audienceLabel}</span>
                {audience === EVENT_AUDIENCE.LGBT_FRIENDLY && (
                  <LgbtFriendlyHelpIcon isDark={isDark} size={13} />
                )}
              </span>
            </div>
          </div>

          <section className="mt-4">
            <h3 className="text-sm font-bold">About this event</h3>
            <p
              className={`mt-2 text-xs leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere] ${isDark ? "text-white/65" : "text-gray-600"
                }`}
            >
              {description}
            </p>
          </section>

          <EventParticipantsList
            accessToken={accessToken}
            eventId={event.id}
            host={host}
            isDark={isDark}
            onOpenProfile={onOpenProfile}
            participantCount={participantCount}
          />

          {commentsPreview.text && (
            <section className="mt-4 border-t border-current/10 pt-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold">Comments</h3>
                {commentsPreview.isTruncated && (
                  <button
                    aria-expanded={isCommentsExpanded}
                    className="cursor-pointer text-[10px] font-semibold text-[#ff65ac] transition hover:underline"
                    onClick={() =>
                      setExpandedCommentsEventId(isCommentsExpanded ? null : event.id)
                    }
                    type="button"
                  >
                    {isCommentsExpanded ? "Show less" : "View all"}
                  </button>
                )}
              </div>
              <p
                className={`mt-2 text-xs leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere] ${isDark ? "text-white/65" : "text-gray-600"
                  }`}
              >
                {isCommentsExpanded ? String(event.comments).trim() : commentsPreview.text}
              </p>
            </section>
          )}
        </div>
        <StylishScrollbarTrack
          scroll={detailsScroll}
          className="absolute top-2 right-1 bottom-3"
        />
      </div>

      <div
        className={`flex items-center justify-between gap-3 border-t px-4 py-3 ${isDark ? "border-white/10" : "border-gray-200"
          }`}
      >
        <div>
          <p className="text-sm font-bold">
            {isOwner
              ? "You're hosting"
              : isJoined
                ? "You're in!"
                : participantCount >= capacity
                  ? "Event is full"
                  : "Open to join"}
          </p>
          <p className={`mt-1 text-[10px] ${isDark ? "text-white/55" : "text-gray-500"}`}>
            {isOwner
              ? "Your place is included"
              : isJoined
                ? "You joined this event"
                : `${spotsLeft} ${spotsLeft === 1 ? "spot" : "spots"} left`}
          </p>
        </div>
        <button
          className="min-h-10 rounded-full bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] px-5 text-xs font-bold text-[#171717] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!canJoin || isJoining}
          onClick={() => onJoin(event)}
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
                  : "Join event"}
        </button>
      </div>
    </aside>
  );
}
