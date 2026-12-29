import { normalizeHexColor } from "./colorUtils.js";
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

export { normalizeHexColor };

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

export function normalizeFacebookHandle(handle) {
  if (typeof handle !== "string") return "";
  let cleaned = handle.trim();
  if (!cleaned) return "";
  cleaned = cleaned.replace(/^https?:\/\/(www\.)?facebook\.com\//i, "");
  cleaned = cleaned.replace(/^(www\.)?facebook\.com\//i, "");
  cleaned = cleaned.split(/[?#]/)[0];
  cleaned = cleaned.replace(/\/+$/g, "");
  cleaned = cleaned.replace(/^@+/, "");
  return cleaned.trim();
}

export function getFacebookUrl(handle) {
  const clean = normalizeFacebookHandle(handle);
  if (!clean) return "";
  return `https://facebook.com/${encodeURIComponent(clean)}`;
}

const FACEBOOK_STORAGE_PREFIX = "enjoint-facebook:";

export function saveFacebookProfile(userOrKey, facebook, storage) {
  const userKey = getProfileUserKey(userOrKey);
  const resolvedStorage = resolveStorage(storage);
  if (!resolvedStorage || !userKey) return;
  try {
    resolvedStorage.setItem(
      `${FACEBOOK_STORAGE_PREFIX}${userKey}`,
      JSON.stringify({
        facebookHandle: normalizeFacebookHandle(facebook?.facebookHandle),
        facebookConnected: Boolean(
          facebook?.facebookConnected && facebook?.facebookHandle,
        ),
      }),
    );
  } catch (error) {
    console.error("Unable to save Facebook profile:", error);
  }
}

export function readFacebookProfile(userOrKey, storage) {
  const userKey = getProfileUserKey(userOrKey);
  const resolvedStorage = resolveStorage(storage);
  if (!resolvedStorage || !userKey) {
    return { facebookHandle: "", facebookConnected: false };
  }
  try {
    const raw = resolvedStorage.getItem(`${FACEBOOK_STORAGE_PREFIX}${userKey}`);
    if (!raw) return { facebookHandle: "", facebookConnected: false };
    const parsed = JSON.parse(raw);
    return {
      facebookHandle: normalizeFacebookHandle(parsed?.facebookHandle),
      facebookConnected: Boolean(parsed?.facebookConnected),
    };
  } catch {
    return { facebookHandle: "", facebookConnected: false };
  }
}

export function withFacebookProfile(user, storage) {
  if (!user || typeof user !== "object") return user;
  const local = readFacebookProfile(user, storage);
  const facebookHandle =
    normalizeFacebookHandle(user.facebookHandle) || local.facebookHandle;
  return {
    ...user,
    facebookHandle,
    facebookConnected: Boolean(
      user.facebookConnected || local.facebookConnected || facebookHandle,
    ),
  };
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

function isQuotaExceededError(error) {
  return (
    error?.name === "QuotaExceededError" ||
    error?.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    error?.code === 22 ||
    error?.code === 1014 ||
    /quota/i.test(String(error?.message || ""))
  );
}

export function hasAppearanceChanges(currentAppearance, savedAppearance) {
  return (
    (currentAppearance?.banner || "") !== (savedAppearance?.banner || "") ||
    normalizeHexColor(currentAppearance?.canvasColor, DEFAULT_CANVAS_COLOR) !==
      normalizeHexColor(savedAppearance?.canvasColor, DEFAULT_CANVAS_COLOR)
  );
}

export function hasBackendProfileChanges(profile, savedProfile, profilePhoto) {
  const currentInterests = Array.isArray(profile?.interests)
    ? profile.interests
    : [];
  const savedInterests = Array.isArray(savedProfile?.interests)
    ? savedProfile.interests
    : [];
  const interestsChanged =
    currentInterests.length !== savedInterests.length ||
    currentInterests.some((interest, index) => interest !== savedInterests[index]);

  return (
    (profile?.username || "") !== (savedProfile?.username || "") ||
    String(profile?.age ?? "") !== String(savedProfile?.age ?? "") ||
    (profile?.gender || "") !== (savedProfile?.gender || "") ||
    (profile?.description || "") !== (savedProfile?.description || "") ||
    interestsChanged ||
    (profile?.instagram || "") !== (savedProfile?.instagram || "") ||
    Boolean(profile?.instagramConnected) !==
      Boolean(savedProfile?.instagramConnected) ||
    (profile?.facebook || "") !== (savedProfile?.facebook || "") ||
    Boolean(profile?.facebookConnected) !==
      Boolean(savedProfile?.facebookConnected) ||
    (profilePhoto || "") !== (savedProfile?.photo || "")
  );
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
    } catch (error) {
      return {
        ok: false,
        customization: next,
        error: isQuotaExceededError(error)
          ? "Browser storage is full. Try choosing a smaller banner image or a preset banner."
          : "Could not save profile appearance in this browser.",
      };
    }
  }

  notifyProfileChanged(userKey);
  return {
    ok: true,
    customization: next,
    error: "",
  };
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
