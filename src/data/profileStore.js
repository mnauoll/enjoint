import {
  DEFAULT_BANNER_URL,
  DEFAULT_CANVAS_COLOR,
} from "./profilePresets.js";

const STORAGE_PREFIX = "enjoint-profile-customization:";
const CHANGE_EVENT = "enjoint-profile-changed";

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function notifyProfileChanged(userKey) {
  if (
    typeof window === "undefined" ||
    typeof window.dispatchEvent !== "function" ||
    typeof CustomEvent !== "function"
  ) {
    return;
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: userKey }));
}

export function getProfileUserKey(userOrKey) {
  if (typeof userOrKey === "string") {
    const trimmed = userOrKey.trim();
    return trimmed || "me";
  }
  if (userOrKey && typeof userOrKey === "object") {
    for (const candidate of [
      userOrKey.friendId,
      userOrKey.id,
      userOrKey.username,
    ]) {
      if (candidate !== null && candidate !== undefined) {
        const trimmed = String(candidate).trim();
        if (trimmed) return trimmed;
      }
    }
  }
  return "me";
}

function storageKeyFor(userOrKey) {
  return `${STORAGE_PREFIX}${getProfileUserKey(userOrKey)}`;
}

export function getDefaultProfileCustomization() {
  return {
    banner: DEFAULT_BANNER_URL,
    canvasColor: DEFAULT_CANVAS_COLOR,
  };
}

export function normalizeHexColor(color, fallback = DEFAULT_CANVAS_COLOR) {
  if (typeof color !== "string") return fallback;
  const trimmed = color.trim();
  const shortMatch = /^#([0-9a-fA-F]{3})$/.exec(trimmed);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].toUpperCase();
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  const fullMatch = /^#([0-9a-fA-F]{6})$/.exec(trimmed);
  if (fullMatch) {
    return `#${fullMatch[1].toUpperCase()}`;
  }
  return fallback;
}

export function normalizeInstagramHandle(handle) {
  if (typeof handle !== "string") return "";
  let cleaned = handle.trim();
  if (!cleaned) return "";
  cleaned = cleaned.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "");
  cleaned = cleaned.replace(/^(www\.)?instagram\.com\//i, "");
  cleaned = cleaned.split(/[?#]/)[0];
  cleaned = cleaned.replace(/\/+$/g, "");
  cleaned = cleaned.replace(/^@+/, "");
  return cleaned.trim();
}

export function getInstagramUrl(handle) {
  const clean = normalizeInstagramHandle(handle);
  if (!clean) return "";
  return `https://instagram.com/${encodeURIComponent(clean)}`;
}

export function getProfileHandle(username) {
  if (typeof username !== "string") return "member";
  const slug = username
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/\s+/g, "");
  return slug || "member";
}

function normalizeCustomization(raw) {
  const defaults = getDefaultProfileCustomization();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return defaults;
  }
  const banner =
    typeof raw.banner === "string" && raw.banner.trim()
      ? raw.banner.trim()
      : defaults.banner;
  const canvasColor = normalizeHexColor(raw.canvasColor, defaults.canvasColor);
  return {
    ...raw,
    banner,
    canvasColor,
  };
}

export function getProfileCustomization(userOrKey, storage) {
  const resolvedStorage = resolveStorage(storage);
  if (!resolvedStorage) return getDefaultProfileCustomization();

  try {
    const raw = resolvedStorage.getItem(storageKeyFor(userOrKey));
    if (!raw) return getDefaultProfileCustomization();
    return normalizeCustomization(JSON.parse(raw));
  } catch {
    return getDefaultProfileCustomization();
  }
}

export function getProfileCustomizationWithDefaults(
  userOrKey,
  defaults,
  storage,
) {
  const fallback = normalizeCustomization(defaults);
  const resolvedStorage = resolveStorage(storage);
  if (!resolvedStorage) return fallback;

  try {
    const raw = resolvedStorage.getItem(storageKeyFor(userOrKey));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return fallback;
    }
    return {
      ...parsed,
      banner:
        typeof parsed.banner === "string" && parsed.banner.trim()
          ? parsed.banner.trim()
          : fallback.banner,
      canvasColor: normalizeHexColor(parsed.canvasColor, fallback.canvasColor),
    };
  } catch {
    return fallback;
  }
}

export function saveProfileCustomization(userOrKey, patch, storage) {
  const userKey = getProfileUserKey(userOrKey);
  const current = getProfileCustomization(userKey, storage);
  const next = normalizeCustomization({
    ...current,
    ...(patch && typeof patch === "object" && !Array.isArray(patch) ? patch : {}),
  });

  const resolvedStorage = resolveStorage(storage);
  if (resolvedStorage) {
    try {
      resolvedStorage.setItem(storageKeyFor(userKey), JSON.stringify(next));
    } catch {
      // Ignore storage quota / private-mode errors and return normalized state.
    }
  }

  notifyProfileChanged(userKey);
  return next;
}

export const updateProfileCustomization = saveProfileCustomization;

export function resetProfileCustomization(userOrKey, storage) {
  const userKey = getProfileUserKey(userOrKey);
  const resolvedStorage = resolveStorage(storage);
  if (resolvedStorage) {
    try {
      resolvedStorage.removeItem(storageKeyFor(userKey));
    } catch {
      // Ignore storage errors safely.
    }
  }
  notifyProfileChanged(userKey);
  return getDefaultProfileCustomization();
}

export function subscribeToProfileCustomization(onChange) {
  if (
    typeof window === "undefined" ||
    typeof window.addEventListener !== "function"
  ) {
    return () => {};
  }
  const handleChange = () => onChange();
  window.addEventListener(CHANGE_EVENT, handleChange);
  window.addEventListener("storage", handleChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handleChange);
    window.removeEventListener("storage", handleChange);
  };
}
