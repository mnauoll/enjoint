import { normalizeHexColor } from "./colorUtils.js";
import { getProfileHandle, getProfileUserKey } from "./profileStore.js";
import {
  DEFAULT_STAMP_ICON_ID,
  resolveStampIconId,
} from "./stampIcons.js";

const PERSONAL_STAMP_PREFIX = "enjoint-personal-stamp:";
const RECEIVED_STAMPS_PREFIX = "enjoint-received-stamps:";
const STAMPS_CHANGE_EVENT = "enjoint-stamps-changed";

export const STAMP_BORDER_STYLES = ["dashed", "solid"];
export const DEFAULT_STAMP_BORDER_STYLE = "dashed";

export const STAMP_SHAPES = ["scalloped", "circle"];
export const DEFAULT_STAMP_SHAPE = "scalloped";

export const DEFAULT_STAMP_DESIGN = {
  iconId: DEFAULT_STAMP_ICON_ID,
  bgColor: "#FFF0D9",
  iconColor: "#FF813E",
  borderColor: "#FF813E",
  borderStyle: DEFAULT_STAMP_BORDER_STYLE,
  shape: DEFAULT_STAMP_SHAPE,
};

export function normalizeStampBorderStyle(
  value,
  fallback = DEFAULT_STAMP_BORDER_STYLE,
) {
  const normalizedFallback =
    typeof fallback === "string" &&
    STAMP_BORDER_STYLES.includes(fallback.trim().toLowerCase())
      ? fallback.trim().toLowerCase()
      : DEFAULT_STAMP_BORDER_STYLE;

  if (typeof value !== "string") {
    return normalizedFallback;
  }

  const candidate = value.trim().toLowerCase();
  return STAMP_BORDER_STYLES.includes(candidate)
    ? candidate
    : normalizedFallback;
}

export function normalizeStampShape(
  value,
  fallback = DEFAULT_STAMP_SHAPE,
) {
  const normalizedFallback =
    typeof fallback === "string" &&
    STAMP_SHAPES.includes(fallback.trim().toLowerCase())
      ? fallback.trim().toLowerCase()
      : DEFAULT_STAMP_SHAPE;

  if (typeof value !== "string") {
    return normalizedFallback;
  }

  const candidate = value.trim().toLowerCase();
  return STAMP_SHAPES.includes(candidate) ? candidate : normalizedFallback;
}

export function buildScallopCirclePath(cx, cy, outerR, innerR, lobes = 32) {
  const step = (Math.PI * 2) / lobes;
  const points = [];
  for (let i = 0; i < lobes; i += 1) {
    const startAngle = i * step;
    const midAngle = startAngle + step / 2;
    const endAngle = startAngle + step;

    const x1 = cx + Math.cos(startAngle) * innerR;
    const y1 = cy + Math.sin(startAngle) * innerR;
    const cx1 = cx + Math.cos(midAngle) * outerR;
    const cy1 = cy + Math.sin(midAngle) * outerR;
    const x2 = cx + Math.cos(endAngle) * innerR;
    const y2 = cy + Math.sin(endAngle) * innerR;

    if (i === 0) {
      points.push(`M ${x1.toFixed(2)} ${y1.toFixed(2)}`);
    }
    points.push(`Q ${cx1.toFixed(2)} ${cy1.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`);
  }
  points.push("Z");
  return points.join(" ");
}

const DEMO_SEED_STAMPS = [
  {
    id: "seed-stamp-1",
    giverKey: "EG41K92M3N7P1",
    giverUsername: "ennagraffles",
    giverHandle: "ennagraffles",
    givenAt: "2026-10-25T18:30:00.000Z",
    fallbackDesign: {
      iconId: "coffee",
      bgColor: "#FDEAE9",
      iconColor: "#B93842",
      borderColor: "#B93842",
    },
  },
  {
    id: "seed-stamp-2",
    giverKey: "FM72P84Q6R1S5",
    giverUsername: "fillipmocap",
    giverHandle: "fillipmocap",
    givenAt: "2026-10-22T15:10:00.000Z",
    fallbackDesign: {
      iconId: "clover",
      bgColor: "#6CE0A5",
      iconColor: "#FFFFFF",
      borderColor: "#FFFFFF",
    },
  },
  {
    id: "seed-stamp-3",
    giverKey: "MB58T31V9W4X2",
    giverUsername: "michalbojchkin",
    giverHandle: "michalbojchkin",
    givenAt: "2026-10-19T12:00:00.000Z",
    fallbackDesign: {
      iconId: "music",
      bgColor: "#B2B4B8",
      iconColor: "#A8245B",
      borderColor: "#A8245B",
    },
  },
  {
    id: "seed-stamp-4",
    giverKey: "FM64R8T2V5W9",
    giverUsername: "Floyd Miles",
    giverHandle: "floydmiles",
    givenAt: "2026-10-14T19:45:00.000Z",
    fallbackDesign: {
      iconId: "icon-park-outline-coconut-tree",
      bgColor: "#E53946",
      iconColor: "#FFFFFF",
      borderColor: "#FFFFFF",
    },
  },
  {
    id: "seed-stamp-5",
    giverKey: "RR93X7KL2MBN4",
    giverUsername: "Ronald Richards",
    giverHandle: "ronaldrichards",
    givenAt: "2026-10-10T11:20:00.000Z",
    fallbackDesign: {
      iconId: "icon-park-outline-smiling-face",
      bgColor: "#DC9466",
      iconColor: "#FFFFFF",
      borderColor: "#FFFFFF",
    },
  },
  {
    id: "seed-stamp-6",
    giverKey: "JC82M24N7P9Q2",
    giverUsername: "Jane Cooper",
    giverHandle: "janecooper",
    givenAt: "2026-10-06T09:15:00.000Z",
    fallbackDesign: {
      iconId: "icon-park-outline-blossom",
      bgColor: "#E5B8F4",
      iconColor: "#A8245B",
      borderColor: "#A8245B",
    },
  },
  {
    id: "seed-stamp-7",
    giverKey: "marcuslee",
    giverUsername: "Marcus Lee",
    giverHandle: "marcuslee",
    givenAt: "2026-10-02T16:40:00.000Z",
    fallbackDesign: {
      iconId: "icon-park-outline-planet",
      bgColor: "#3B62C6",
      iconColor: "#FF813E",
      borderColor: "#FF813E",
    },
  },
  {
    id: "seed-stamp-8",
    giverKey: "sofialin",
    giverUsername: "Sofia Lin",
    giverHandle: "sofialin",
    givenAt: "2026-09-27T14:05:00.000Z",
    fallbackDesign: {
      iconId: "icon-park-outline-cat",
      bgColor: "#76D3DA",
      iconColor: "#1F2937",
      borderColor: "#1F2937",
    },
  },
];

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function notifyStampsChanged(detail) {
  if (
    typeof window === "undefined" ||
    typeof window.dispatchEvent !== "function" ||
    typeof CustomEvent !== "function"
  ) {
    return;
  }
  window.dispatchEvent(new CustomEvent(STAMPS_CHANGE_EVENT, { detail }));
}

function personalKeyFor(creatorOrKey) {
  return `${PERSONAL_STAMP_PREFIX}${getProfileUserKey(creatorOrKey)}`;
}

function receivedKeyFor(recipientOrKey) {
  return `${RECEIVED_STAMPS_PREFIX}${getProfileUserKey(recipientOrKey)}`;
}

export function normalizeStampDesign(raw, fallback = DEFAULT_STAMP_DESIGN) {
  const safeFallback = {
    iconId: resolveStampIconId(
      fallback?.iconId ?? fallback?.iconSlug,
      DEFAULT_STAMP_ICON_ID,
    ),
    bgColor: normalizeHexColor(fallback?.bgColor, DEFAULT_STAMP_DESIGN.bgColor),
    iconColor: normalizeHexColor(
      fallback?.iconColor,
      DEFAULT_STAMP_DESIGN.iconColor,
    ),
    borderColor: normalizeHexColor(
      fallback?.borderColor,
      DEFAULT_STAMP_DESIGN.borderColor,
    ),
    borderStyle: normalizeStampBorderStyle(
      fallback?.borderStyle,
      DEFAULT_STAMP_DESIGN.borderStyle,
    ),
    shape: normalizeStampShape(
      fallback?.shape,
      DEFAULT_STAMP_DESIGN.shape,
    ),
  };

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return safeFallback;
  }

  return {
    iconId: resolveStampIconId(
      raw.iconId ?? raw.iconSlug,
      safeFallback.iconId,
    ),
    bgColor: normalizeHexColor(raw.bgColor, safeFallback.bgColor),
    iconColor: normalizeHexColor(raw.iconColor, safeFallback.iconColor),
    borderColor: normalizeHexColor(raw.borderColor, safeFallback.borderColor),
    borderStyle: normalizeStampBorderStyle(
      raw.borderStyle,
      safeFallback.borderStyle,
    ),
    shape: normalizeStampShape(raw.shape, safeFallback.shape),
  };
}

export function getPersonalStamp(creatorOrKey, storage) {
  const resolvedStorage = resolveStorage(storage);
  if (!resolvedStorage) return null;

  try {
    const raw = resolvedStorage.getItem(personalKeyFor(creatorOrKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    const design = normalizeStampDesign(parsed);
    return {
      ...design,
      updatedAt:
        typeof parsed.updatedAt === "string" && parsed.updatedAt.trim()
          ? parsed.updatedAt
          : new Date(0).toISOString(),
    };
  } catch {
    return null;
  }
}

export function savePersonalStamp(creatorOrKey, design, storage) {
  const creatorKey = getProfileUserKey(creatorOrKey);
  const normalized = normalizeStampDesign(design);
  const record = {
    ...normalized,
    updatedAt: new Date().toISOString(),
  };

  const resolvedStorage = resolveStorage(storage);
  if (resolvedStorage) {
    try {
      resolvedStorage.setItem(personalKeyFor(creatorKey), JSON.stringify(record));
    } catch {
      // Ignore storage quota or private-mode errors safely.
    }
  }

  notifyStampsChanged({ type: "personal", creatorKey });
  return record;
}

function readStoredReceipts(recipientKey, storage) {
  const resolvedStorage = resolveStorage(storage);
  if (!resolvedStorage) return [];

  try {
    const raw = resolvedStorage.getItem(receivedKeyFor(recipientKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function extractReceiptGiverKey(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return "";
  const candidate =
    raw.giverKey ||
    raw.giverFriendId ||
    raw.giverId ||
    raw.giverUsername ||
    raw.giverHandle;
  if (!candidate) return "";
  return getProfileUserKey(candidate);
}

function isRemovalTombstone(raw) {
  return Boolean(
    raw &&
      typeof raw === "object" &&
      !Array.isArray(raw) &&
      raw.removed === true &&
      extractReceiptGiverKey(raw),
  );
}

function normalizeReceipt(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || raw.removed === true) {
    return null;
  }
  const giverKey = getProfileUserKey(
    raw.giverKey ||
      raw.giverFriendId ||
      raw.giverId ||
      raw.giverUsername ||
      raw.giverHandle,
  );
  const giverUsername =
    (typeof raw.giverUsername === "string" && raw.giverUsername.trim()) ||
    (typeof raw.giverHandle === "string" && raw.giverHandle.trim()) ||
    giverKey;
  const giverHandle = getProfileHandle(raw.giverHandle || giverUsername);
  const rawDate = raw.givenAt || raw.createdAt;
  const givenAt =
    typeof rawDate === "string" && rawDate.trim()
      ? rawDate
      : new Date(0).toISOString();
  const id =
    typeof raw.id === "string" && raw.id.trim()
      ? raw.id
      : `stamp:${giverKey}:${givenAt}`;

  return {
    id,
    giverKey,
    giverUsername,
    giverHandle,
    givenAt,
    fallbackDesign: normalizeStampDesign(raw.fallbackDesign || raw.design || raw),
  };
}

function resolveReceiptDesign(receipt, storage) {
  const livePersonalStamp = getPersonalStamp(receipt.giverKey, storage);
  if (livePersonalStamp) {
    return {
      iconId: livePersonalStamp.iconId,
      bgColor: livePersonalStamp.bgColor,
      iconColor: livePersonalStamp.iconColor,
      borderColor: livePersonalStamp.borderColor,
      borderStyle: livePersonalStamp.borderStyle,
      shape: livePersonalStamp.shape,
    };
  }
  return normalizeStampDesign(receipt.fallbackDesign);
}

export function getDemoSeedStampsForMember(memberOrKey) {
  const memberKey = getProfileUserKey(memberOrKey);
  const memberHandle =
    memberOrKey && typeof memberOrKey === "object"
      ? getProfileHandle(memberOrKey.username || memberOrKey.name || "")
      : getProfileHandle(memberKey);

  return DEMO_SEED_STAMPS.filter(
    (stamp) =>
      stamp.giverKey !== memberKey &&
      stamp.giverHandle.toLowerCase() !== memberHandle.toLowerCase(),
  );
}

export function getReceivedStamps(recipientOrKey, seedStamps = [], storage) {
  const recipientKey = getProfileUserKey(recipientOrKey);
  const stored = readStoredReceipts(recipientKey, storage);
  const safeSeeds = Array.isArray(seedStamps) ? seedStamps : [];

  const byGiverKey = new Map();

  for (const item of safeSeeds) {
    const normalized = normalizeReceipt(item);
    if (normalized && normalized.giverKey !== recipientKey) {
      byGiverKey.set(normalized.giverKey, normalized);
    }
  }

  for (const item of stored) {
    if (isRemovalTombstone(item)) {
      byGiverKey.delete(extractReceiptGiverKey(item));
      continue;
    }
    const normalized = normalizeReceipt(item);
    if (normalized && normalized.giverKey !== recipientKey) {
      byGiverKey.set(normalized.giverKey, normalized);
    }
  }

  return Array.from(byGiverKey.values())
    .sort((a, b) => Date.parse(b.givenAt) - Date.parse(a.givenAt))
    .map((receipt) => ({
      id: receipt.id,
      giverKey: receipt.giverKey,
      giverUsername: receipt.giverUsername,
      giverHandle: receipt.giverHandle,
      givenAt: receipt.givenAt,
      design: resolveReceiptDesign(receipt, storage),
    }));
}

export function hasGivenStamp(
  giverOrKey,
  recipientOrKey,
  seedStamps = [],
  storage,
) {
  const giverKey = getProfileUserKey(giverOrKey);
  const recipientKey = getProfileUserKey(recipientOrKey);
  const received = getReceivedStamps(recipientKey, seedStamps, storage);
  return received.some((stamp) => stamp.giverKey === giverKey);
}

export function giveStamp(
  {
    giverKey: rawGiverKey,
    giverUsername,
    giverHandle,
    recipientKey: rawRecipientKey,
    seedStamps = [],
  },
  storage,
) {
  const giverKey = getProfileUserKey(rawGiverKey);
  const recipientKey = getProfileUserKey(rawRecipientKey);

  if (giverKey === recipientKey) {
    return { ok: false, reason: "self" };
  }

  if (hasGivenStamp(giverKey, recipientKey, seedStamps, storage)) {
    return { ok: false, reason: "already-given" };
  }

  const personal = getPersonalStamp(giverKey, storage);
  const fallbackDesign = personal
    ? normalizeStampDesign(personal)
    : DEFAULT_STAMP_DESIGN;
  const username =
    (typeof giverUsername === "string" && giverUsername.trim()) || giverKey;
  const handle = getProfileHandle(giverHandle || username);
  const givenAt = new Date().toISOString();

  const receipt = {
    id: `stamp:${giverKey}:${recipientKey}:${Date.now()}`,
    giverKey,
    giverUsername: username,
    giverHandle: handle,
    givenAt,
    fallbackDesign,
  };

  const existing = readStoredReceipts(recipientKey, storage).filter(
    (item) => extractReceiptGiverKey(item) !== giverKey,
  );
  const next = [receipt, ...existing];

  const resolvedStorage = resolveStorage(storage);
  if (resolvedStorage) {
    try {
      resolvedStorage.setItem(receivedKeyFor(recipientKey), JSON.stringify(next));
    } catch {
      // Ignore storage quota or private-mode errors safely.
    }
  }

  notifyStampsChanged({ type: "given", giverKey, recipientKey });

  return {
    ok: true,
    stamp: {
      id: receipt.id,
      giverKey: receipt.giverKey,
      giverUsername: receipt.giverUsername,
      giverHandle: receipt.giverHandle,
      givenAt: receipt.givenAt,
      design: resolveReceiptDesign(receipt, storage),
    },
  };
}

export function attemptGiveStamp(
  {
    giverKey: rawGiverKey,
    giverUsername,
    giverHandle,
    recipientKey: rawRecipientKey,
    seedStamps = [],
  },
  storage,
) {
  const giverKey = getProfileUserKey(rawGiverKey);
  const recipientKey = getProfileUserKey(rawRecipientKey);

  if (giverKey === recipientKey) {
    return { ok: false, reason: "self" };
  }

  if (hasGivenStamp(giverKey, recipientKey, seedStamps, storage)) {
    return { ok: false, reason: "already-given" };
  }

  const personal = getPersonalStamp(giverKey, storage);
  if (!personal) {
    return { ok: false, reason: "needs-personal-stamp" };
  }

  return giveStamp(
    {
      giverKey,
      giverUsername,
      giverHandle,
      recipientKey,
      seedStamps,
    },
    storage,
  );
}

export function savePersonalStampAndGive(
  {
    giverKey: rawGiverKey,
    giverUsername,
    giverHandle,
    recipientKey: rawRecipientKey,
    design,
    seedStamps = [],
  },
  storage,
) {
  const giverKey = getProfileUserKey(rawGiverKey);
  const personalStamp = savePersonalStamp(giverKey, design, storage);
  const result = giveStamp(
    {
      giverKey,
      giverUsername,
      giverHandle,
      recipientKey: rawRecipientKey,
      seedStamps,
    },
    storage,
  );
  return {
    ...result,
    personalStamp,
  };
}

export function removeStamp(
  {
    giverKey: rawGiverKey,
    recipientKey: rawRecipientKey,
    seedStamps = [],
  },
  storage,
) {
  const giverKey = getProfileUserKey(rawGiverKey);
  const recipientKey = getProfileUserKey(rawRecipientKey);

  if (giverKey === recipientKey) {
    return { ok: false, reason: "self" };
  }

  if (!hasGivenStamp(giverKey, recipientKey, seedStamps, storage)) {
    return { ok: false, reason: "not-given" };
  }

  const safeSeeds = Array.isArray(seedStamps) ? seedStamps : [];
  const existsInSeeds = safeSeeds.some((item) => {
    const normalized = normalizeReceipt(item);
    return normalized && normalized.giverKey === giverKey;
  });

  const remaining = readStoredReceipts(recipientKey, storage).filter(
    (item) => extractReceiptGiverKey(item) !== giverKey,
  );
  const next = existsInSeeds
    ? [{ giverKey, removed: true, removedAt: new Date().toISOString() }, ...remaining]
    : remaining;

  const resolvedStorage = resolveStorage(storage);
  if (resolvedStorage) {
    try {
      if (next.length === 0 && typeof resolvedStorage.removeItem === "function") {
        resolvedStorage.removeItem(receivedKeyFor(recipientKey));
      } else {
        resolvedStorage.setItem(receivedKeyFor(recipientKey), JSON.stringify(next));
      }
    } catch {
      // Ignore storage quota or private-mode errors safely.
    }
  }

  notifyStampsChanged({ type: "removed", giverKey, recipientKey });

  return { ok: true };
}

export function getStampGiverProfileTarget(stamp) {
  if (!stamp || typeof stamp !== "object") return null;

  const friendId =
    typeof stamp.giverKey === "string" ? stamp.giverKey.trim() : "";
  const username =
    (typeof stamp.giverUsername === "string" && stamp.giverUsername.trim()) ||
    (typeof stamp.giverHandle === "string" && stamp.giverHandle.trim()) ||
    friendId;
  const handle =
    typeof stamp.giverHandle === "string" ? stamp.giverHandle.trim() : "";

  if (!friendId && !username) return null;

  return {
    friendId,
    username,
    ...(handle ? { handle } : {}),
  };
}

export function subscribeToStamps(onChange) {
  if (
    typeof window === "undefined" ||
    typeof window.addEventListener !== "function"
  ) {
    return () => {};
  }
  const handleChange = () => onChange();
  window.addEventListener(STAMPS_CHANGE_EVENT, handleChange);
  window.addEventListener("storage", handleChange);
  return () => {
    window.removeEventListener(STAMPS_CHANGE_EVENT, handleChange);
    window.removeEventListener("storage", handleChange);
  };
}
