import {
  matchesEventCategory,
  resolveCanonicalCategoryLabel,
} from "../../data/eventTypes.js";

const WEEKDAY_NAMES = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

const LGBT_FRIENDLY_STORAGE_KEY = "enjoint-event-lgbt-friendly";

export const EVENT_AUDIENCE = {
  ALL_GENDERS: "all-genders",
  WOMEN_ONLY: "women-only",
  LGBT_FRIENDLY: "lgbt-friendly",
};

export const LGBT_FRIENDLY_NOTE =
  "This type of event welcomes people of all genders, sexual orientations, and self-identifications — please be friendly.";

function resolveStorage(storage) {
  if (storage && typeof storage.getItem === "function") {
    return storage;
  }
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function readStoredLgbtFriendlyMap(storage) {
  const resolvedStorage = resolveStorage(storage);
  if (!resolvedStorage) return {};

  try {
    const raw = resolvedStorage.getItem(LGBT_FRIENDLY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function getStoredEventLgbtFriendly(eventId, storage) {
  if (eventId === null || eventId === undefined || eventId === "") return false;
  const map = readStoredLgbtFriendlyMap(storage);
  return Boolean(map[String(eventId)]);
}

export function saveStoredEventAudience(
  eventId,
  { womenOnly = false, lgbtFriendly = false } = {},
  storage,
) {
  if (eventId === null || eventId === undefined || eventId === "") return;
  const resolvedStorage = resolveStorage(storage);
  if (!resolvedStorage) return;

  const map = readStoredLgbtFriendlyMap(resolvedStorage);
  const key = String(eventId);
  const shouldStoreLgbt = !womenOnly && Boolean(lgbtFriendly);

  if (shouldStoreLgbt) {
    map[key] = true;
  } else {
    delete map[key];
  }

  try {
    resolvedStorage.setItem(LGBT_FRIENDLY_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or privacy-mode failures
  }
}

export function getEventCategoryLabel(event) {
  const rawCategory = String(event?.category || event?.type || "").trim();
  if (!rawCategory || rawCategory.toLowerCase() === "free") {
    return "Other";
  }
  return resolveCanonicalCategoryLabel(rawCategory) || "Other";
}

export function getEventAudience(event, storage) {
  if (event?.womenOnly || event?.women_only) {
    return EVENT_AUDIENCE.WOMEN_ONLY;
  }
  if (
    event?.lgbtFriendly ||
    event?.lgbt_friendly ||
    getStoredEventLgbtFriendly(event?.id, storage)
  ) {
    return EVENT_AUDIENCE.LGBT_FRIENDLY;
  }
  return EVENT_AUDIENCE.ALL_GENDERS;
}

export function getEventAudienceLabel(event, storage) {
  const audience = getEventAudience(event, storage);
  if (audience === EVENT_AUDIENCE.WOMEN_ONLY) return "Women only";
  if (audience === EVENT_AUDIENCE.LGBT_FRIENDLY) return "LGBT-friendly";
  return "All genders";
}

export function getNextExclusiveAudience(
  current = { womenOnly: false, lgbtFriendly: false },
  toggledField,
) {
  if (toggledField === "womenOnly") {
    const nextWomenOnly = !current.womenOnly;
    return {
      womenOnly: nextWomenOnly,
      lgbtFriendly: nextWomenOnly ? false : Boolean(current.lgbtFriendly),
    };
  }
  if (toggledField === "lgbtFriendly") {
    const nextLgbtFriendly = !current.lgbtFriendly;
    return {
      womenOnly: nextLgbtFriendly ? false : Boolean(current.womenOnly),
      lgbtFriendly: nextLgbtFriendly,
    };
  }
  return {
    womenOnly: Boolean(current.womenOnly),
    lgbtFriendly: !current.womenOnly && Boolean(current.lgbtFriendly),
  };
}

export function adaptMapEvent(event, storage) {
  if (
    !event ||
    !Number.isFinite(event.id) ||
    !Number.isFinite(event.lat) ||
    !Number.isFinite(event.lng)
  ) {
    throw new Error("The events API returned an event with invalid ID or coordinates.");
  }

  const womenOnly = Boolean(event.womenOnly ?? event.women_only);
  const lgbtFriendly =
    !womenOnly &&
    Boolean(
      event.lgbtFriendly ||
        event.lgbt_friendly ||
        getStoredEventLgbtFriendly(event.id, storage),
    );

  return {
    ...event,
    category: getEventCategoryLabel(event),
    womenOnly,
    lgbtFriendly,
    image: event.photo || null,
  };
}

export function getEventCapacity(event) {
  if (Number.isFinite(Number(event.maxParticipants))) {
    return Number(event.maxParticipants);
  }

  const peopleCount = Number.parseInt(event.people, 10);
  return Number.isNaN(peopleCount) ? 12 : peopleCount;
}

export function getEventParticipantCount(event, joinedCount) {
  if (joinedCount !== undefined) return joinedCount;
  if (Number.isFinite(Number(event.attendeesCount))) {
    return Number(event.attendeesCount);
  }
  return event.participants?.length || 1;
}

export function isFemaleGender(gender) {
  const normalized = String(gender || "").trim().toLowerCase();
  return normalized === "woman" || normalized === "female";
}

export function isEventVisibleToGender(event, gender) {
  return !event.womenOnly || isFemaleGender(gender);
}

export function getEventDate(event, referenceDate = new Date()) {
  const dateLabel = String(event.date || "").split("·")[0].trim().toLowerCase();
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  const dottedDate = dateLabel.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (dottedDate) {
    const [, day, month, year] = dottedDate;
    const parsedDate = new Date(Number(year), Number(month) - 1, Number(day));
    if (
      parsedDate.getFullYear() === Number(year) &&
      parsedDate.getMonth() === Number(month) - 1 &&
      parsedDate.getDate() === Number(day)
    ) {
      return parsedDate;
    }
    return null;
  }

  const isoDate = dateLabel.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDate) {
    const [, year, month, day] = isoDate;
    const parsedDate = new Date(Number(year), Number(month) - 1, Number(day));
    return parsedDate.getFullYear() === Number(year) &&
      parsedDate.getMonth() === Number(month) - 1 &&
      parsedDate.getDate() === Number(day)
      ? parsedDate
      : null;
  }

  if (dateLabel === "today") return today;
  if (dateLabel === "tomorrow") {
    today.setDate(today.getDate() + 1);
    return today;
  }

  const weekday = WEEKDAY_NAMES.indexOf(dateLabel);
  if (weekday < 0) return null;
  today.setDate(today.getDate() + ((weekday - today.getDay() + 7) % 7));
  return today;
}

export function getEventLocation(event) {
  return event.address || event.city || "Location to be announced";
}

export function getEventSchedule(event) {
  return [event.date, event.time].filter(Boolean).join(" · ") || "Date to be announced";
}

export const EVENT_DESCRIPTION_MAX_LENGTH = 5000;
export const EVENT_COMMENTS_MAX_LENGTH = 2000;
export const EVENT_COMMENTS_PREVIEW_LIMIT = 120;

export function getEventTextLengthError({ description = "", comments = "" } = {}) {
  if (String(description ?? "").length > EVENT_DESCRIPTION_MAX_LENGTH) {
    return `Description should have at most ${EVENT_DESCRIPTION_MAX_LENGTH} characters.`;
  }
  if (String(comments ?? "").length > EVENT_COMMENTS_MAX_LENGTH) {
    return `Comments should have at most ${EVENT_COMMENTS_MAX_LENGTH} characters.`;
  }
  return "";
}

export function truncateEventText(text, maxChars = EVENT_COMMENTS_PREVIEW_LIMIT) {
  const normalized = String(text ?? "").trim();
  if (normalized.length <= maxChars) {
    return { text: normalized, isTruncated: false };
  }

  const slice = normalized.slice(0, maxChars);
  const lastSpace = slice.lastIndexOf(" ");
  const cutoff =
    lastSpace >= Math.floor(maxChars * 0.6) ? slice.slice(0, lastSpace) : slice;

  return {
    text: `${cutoff.trimEnd()}…`,
    isTruncated: true,
  };
}

export function matchesEventFilters(
  event,
  filters = {},
  { friendNames, referenceDate, storage, userGender } = {},
) {
  const selectedCategories = Array.isArray(filters.categories)
    ? filters.categories.filter(Boolean)
    : filters.category
      ? [filters.category]
      : [];

  const activeCriteria = [];

  if (selectedCategories.length > 0) {
    activeCriteria.push(
      selectedCategories.some((category) =>
        matchesEventCategory(event.category || event.type, category),
      ),
    );
  }

  if (filters.friendsOnly) {
    activeCriteria.push(
      Boolean(
        friendNames &&
          friendNames.has(String(event.host || "").trim().toLowerCase()),
      ),
    );
  }

  const audience = getEventAudience(event, storage);
  if (filters.womenOnly && isFemaleGender(userGender)) {
    activeCriteria.push(audience === EVENT_AUDIENCE.WOMEN_ONLY);
  }
  if (filters.lgbtFriendly) {
    activeCriteria.push(audience === EVENT_AUDIENCE.LGBT_FRIENDLY);
  }

  if (activeCriteria.length > 0 && !activeCriteria.some(Boolean)) {
    return false;
  }

  if (filters.startDate || filters.endDate) {
    const eventDate = getEventDate(event, referenceDate);
    if (!eventDate) return false;
    const startDate = filters.startDate ? new Date(`${filters.startDate}T00:00:00`) : null;
    const endDate = filters.endDate ? new Date(`${filters.endDate}T00:00:00`) : null;
    eventDate.setHours(0, 0, 0, 0);
    if (startDate && eventDate < startDate) return false;
    if (endDate && eventDate > endDate) return false;
  }

  return true;
}
