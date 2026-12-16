const MONTH_SHORT_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MONTH_LONG_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTH_INDEX = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

function buildVerifiedLocalDate(year, monthIndex, day) {
  const date = new Date(year, monthIndex, day);
  if (
    date.getFullYear() === year &&
    date.getMonth() === monthIndex &&
    date.getDate() === day
  ) {
    return date;
  }
  return null;
}

export function parseHistoryEventDate(rawDate) {
  if (rawDate instanceof Date) {
    return Number.isNaN(rawDate.getTime())
      ? null
      : new Date(rawDate.getFullYear(), rawDate.getMonth(), rawDate.getDate());
  }

  if (typeof rawDate !== "string") return null;

  const datePart = rawDate.split("·")[0].trim();
  if (!datePart) return null;

  const dotted = datePart.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (dotted) {
    const [, day, month, year] = dotted;
    return buildVerifiedLocalDate(Number(year), Number(month) - 1, Number(day));
  }

  const iso = datePart.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/);
  if (iso) {
    const [, year, month, day] = iso;
    return buildVerifiedLocalDate(Number(year), Number(month) - 1, Number(day));
  }

  const monthFirst = datePart.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})$/);
  if (monthFirst) {
    const [, monthToken, day, year] = monthFirst;
    const monthIndex = MONTH_INDEX[monthToken.toLowerCase()];
    if (monthIndex !== undefined) {
      return buildVerifiedLocalDate(Number(year), monthIndex, Number(day));
    }
  }

  const dayFirst = datePart.match(/^(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})$/);
  if (dayFirst) {
    const [, day, monthToken, year] = dayFirst;
    const monthIndex = MONTH_INDEX[monthToken.toLowerCase()];
    if (monthIndex !== undefined) {
      return buildVerifiedLocalDate(Number(year), monthIndex, Number(day));
    }
  }

  return null;
}

function normalizeHandleComparison(value) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/^@+/, "").toLowerCase();
}

function resolvePhotoUrl(event) {
  for (const candidate of [event.image, event.photo, event.cover, event.thumbnail]) {
    if (typeof candidate === "string") {
      const trimmed = candidate.trim();
      if (trimmed) return trimmed;
    }
  }
  return null;
}

function resolveHostName(event) {
  for (const candidate of [
    event.host,
    event.hostName,
    event.hostUsername,
    event.createdBy,
    event.creatorUsername,
  ]) {
    if (typeof candidate === "string") {
      const trimmed = candidate.trim();
      if (trimmed) return trimmed;
    }
  }
  return "";
}

function resolveRoleLabel(event, hostName, memberUsername) {
  if (typeof event.role === "string") {
    const normalizedRole = event.role.trim().toLowerCase();
    if (normalizedRole === "created" || normalizedRole === "host") {
      return "Created";
    }
    if (
      normalizedRole === "joined" ||
      normalizedRole === "attendee" ||
      normalizedRole === "participant"
    ) {
      return "Joined";
    }
  }

  if (typeof event.createdByUser === "boolean") {
    return event.createdByUser ? "Created" : "Joined";
  }

  const normalizedHost = normalizeHandleComparison(hostName);
  const normalizedMember = normalizeHandleComparison(memberUsername);
  if (normalizedHost && normalizedMember && normalizedHost === normalizedMember) {
    return "Created";
  }

  return "Joined";
}

function startOfToday(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * "Completed" once the event has happened, "Joined" while it is still ahead.
 * An explicit `completed` boolean on the event wins; otherwise the date decides
 * and undated events are treated as completed.
 */
export function resolveEventStatusLabel(event, parsedDate, now = new Date()) {
  if (event && typeof event.completed === "boolean") {
    return event.completed ? "Completed" : "Joined";
  }
  if (!parsedDate) return "Completed";
  return parsedDate.getTime() < startOfToday(now).getTime()
    ? "Completed"
    : "Joined";
}

export function adaptHistoryEvent(event, options = {}) {
  if (!event || typeof event !== "object") return null;

  const { fallbackIndex = 0, memberUsername = "", now } = options;
  const hostName = resolveHostName(event);
  const roleLabel = resolveRoleLabel(event, hostName, memberUsername);
  const effectiveHost =
    hostName || (typeof memberUsername === "string" ? memberUsername.trim() : "");
  const hostLabel =
    roleLabel === "Created"
      ? effectiveHost
        ? `Created by ${effectiveHost}`
        : "Created"
      : "Joined";

  const parsedDate = parseHistoryEventDate(event.date);
  const statusLabel = resolveEventStatusLabel(event, parsedDate, now);
  const rawDateText =
    typeof event.date === "string" ? event.date.split("·")[0].trim() : "";

  const monthIndex = parsedDate ? parsedDate.getMonth() : -1;
  const day = parsedDate ? parsedDate.getDate() : null;
  const year = parsedDate ? parsedDate.getFullYear() : null;

  const formattedDate = parsedDate
    ? `${MONTH_SHORT_LABELS[monthIndex]} ${day}, ${year}`
    : rawDateText;
  const formattedLongDate = parsedDate
    ? `${MONTH_LONG_LABELS[monthIndex]} ${day}, ${year}`
    : rawDateText;
  const dayNumber = parsedDate ? String(day).padStart(2, "0") : "";
  const monthShort = parsedDate
    ? MONTH_SHORT_LABELS[monthIndex].toUpperCase()
    : "";

  const rawTitle = typeof event.title === "string" ? event.title : event.name;
  const title =
    typeof rawTitle === "string" && rawTitle.trim()
      ? rawTitle.trim()
      : "Untitled event";

  const id =
    event.id !== undefined && event.id !== null && String(event.id).trim() !== ""
      ? event.id
      : `history-event-${fallbackIndex}`;

  return {
    id,
    title,
    photo: resolvePhotoUrl(event),
    roleLabel,
    statusLabel,
    hostLabel,
    formattedDate,
    formattedLongDate,
    dayNumber,
    monthShort,
  };
}

export function formatEventHistory(events, options = {}) {
  if (!Array.isArray(events) || events.length === 0) return [];

  const decorated = [];
  events.forEach((rawEvent, index) => {
    const adapted = adaptHistoryEvent(rawEvent, {
      ...options,
      fallbackIndex: index,
    });
    if (!adapted) return;
    const parsedDate = parseHistoryEventDate(rawEvent?.date);
    decorated.push({
      adapted,
      index,
      timestamp: parsedDate ? parsedDate.getTime() : null,
    });
  });

  decorated.sort((a, b) => {
    if (a.timestamp === null && b.timestamp === null) return a.index - b.index;
    if (a.timestamp === null) return 1;
    if (b.timestamp === null) return -1;
    if (b.timestamp !== a.timestamp) return b.timestamp - a.timestamp;
    return a.index - b.index;
  });

  return decorated.map((entry) => entry.adapted);
}

/**
 * Own profile sees every event (upcoming "Joined" and finished "Completed");
 * other members only see what has already been completed.
 */
export function filterEventsForViewer(events, { isOwnProfile = false } = {}) {
  if (!Array.isArray(events)) return [];
  if (isOwnProfile) return events;
  return events.filter((event) => event && event.statusLabel === "Completed");
}

export function getEventHistoryModalTitle({ isOwnProfile = false, username = "" } = {}) {
  if (isOwnProfile) return "Your event history.";
  const trimmed = typeof username === "string" ? username.trim() : "";
  if (!trimmed) return "Event history.";
  return `${trimmed}'s event history.`;
}
