import { getProfileUserKey } from "./profileStore.js";

export const WALL_REACTION_EMOJIS = ["🔥", "🎉", "❤️", "😂", "👍", "🤘"];

const STORAGE_PREFIX = "enjoint-profile-wall:";
const CHANGE_EVENT = "enjoint-profile-wall-changed";

let idCounter = 0;

function generateId(prefix) {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}-${Math.random().toString(36).slice(2, 7)}`;
}

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function notifyWallChanged(profileKey) {
  if (
    typeof window === "undefined" ||
    typeof window.dispatchEvent !== "function" ||
    typeof CustomEvent !== "function"
  ) {
    return;
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: profileKey }));
}

function storageKeyFor(profileKey) {
  return `${STORAGE_PREFIX}${getProfileUserKey(profileKey)}`;
}

function normalizeIsoTimestamp(value, fallbackIso) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Date(value).toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) {
      return new Date(parsed).toISOString();
    }
  }
  return fallbackIso || new Date().toISOString();
}

function normalizeReactions(rawReactions) {
  if (!rawReactions || typeof rawReactions !== "object" || Array.isArray(rawReactions)) {
    return {};
  }
  const normalized = {};
  for (const [emoji, value] of Object.entries(rawReactions)) {
    if (!WALL_REACTION_EMOJIS.includes(emoji)) continue;
    if (Array.isArray(value)) {
      const uniqueActors = [
        ...new Set(
          value
            .map((actor) => (actor === null || actor === undefined ? "" : String(actor).trim()))
            .filter(Boolean),
        ),
      ];
      if (uniqueActors.length > 0) {
        normalized[emoji] = uniqueActors;
      }
    } else if (typeof value === "number" && Number.isInteger(value) && value > 0) {
      normalized[emoji] = Array.from(
        { length: value },
        (_, index) => `seed-reactor-${emoji}-${index + 1}`,
      );
    }
  }
  return normalized;
}

function normalizeReply(raw, index = 0) {
  if (!raw || typeof raw !== "object") return null;
  const text = typeof raw.text === "string" ? raw.text.trim() : "";
  if (!text) return null;
  const authorName =
    (
      raw.authorName ||
      raw.authorUsername ||
      raw.author?.username ||
      raw.author?.name ||
      "Enjoint member"
    )
      .toString()
      .trim() || "Enjoint member";
  const authorKey = getProfileUserKey(
    raw.authorKey ?? raw.authorId ?? raw.author ?? authorName,
  );
  const authorAvatar =
    typeof raw.authorAvatar === "string"
      ? raw.authorAvatar.trim()
      : typeof raw.authorPhoto === "string"
        ? raw.authorPhoto.trim()
        : typeof raw.avatar === "string"
          ? raw.avatar.trim()
          : typeof raw.author?.photo === "string"
            ? raw.author.photo.trim()
            : "";

  return {
    id:
      typeof raw.id === "string" && raw.id.trim()
        ? raw.id.trim()
        : `reply-seed-${index}`,
    authorKey,
    authorName,
    authorAvatar,
    text,
    createdAt: normalizeIsoTimestamp(raw.createdAt),
  };
}

function normalizePost(raw, index = 0) {
  if (!raw || typeof raw !== "object") return null;
  const text =
    typeof raw.text === "string"
      ? raw.text.trim()
      : typeof raw.body === "string"
        ? raw.body.trim()
        : typeof raw.content === "string"
          ? raw.content.trim()
          : "";
  const photo =
    typeof raw.photo === "string"
      ? raw.photo.trim()
      : typeof raw.image === "string"
        ? raw.image.trim()
        : "";
  if (!text && !photo) return null;

  const authorName =
    (
      raw.authorName ||
      raw.authorUsername ||
      raw.author?.username ||
      raw.author?.name ||
      "Enjoint member"
    )
      .toString()
      .trim() || "Enjoint member";
  const authorKey = getProfileUserKey(
    raw.authorKey ?? raw.authorId ?? raw.author ?? authorName,
  );
  const authorAvatar =
    typeof raw.authorAvatar === "string"
      ? raw.authorAvatar.trim()
      : typeof raw.authorPhoto === "string"
        ? raw.authorPhoto.trim()
        : typeof raw.avatar === "string"
          ? raw.avatar.trim()
          : typeof raw.author?.photo === "string"
            ? raw.author.photo.trim()
            : "";

  const replies = Array.isArray(raw.replies)
    ? raw.replies.map((reply, rIndex) => normalizeReply(reply, rIndex)).filter(Boolean)
    : [];

  return {
    id:
      typeof raw.id === "string" && raw.id.trim()
        ? raw.id.trim()
        : `post-seed-${index}`,
    authorKey,
    authorName,
    authorAvatar,
    text,
    photo,
    createdAt: normalizeIsoTimestamp(raw.createdAt),
    reactions: normalizeReactions(raw.reactions),
    replies,
  };
}

function normalizePostList(list) {
  if (!Array.isArray(list)) return [];
  return list.map((item, index) => normalizePost(item, index)).filter(Boolean);
}

function persistPosts(profileKey, posts, storage) {
  const key = getProfileUserKey(profileKey);
  const resolvedStorage = resolveStorage(storage);
  if (resolvedStorage) {
    try {
      resolvedStorage.setItem(storageKeyFor(key), JSON.stringify(posts));
    } catch {
      // Ignore storage quota or private-mode errors gracefully.
    }
  }
  notifyWallChanged(key);
  return posts;
}

export function getWallPosts(profileKey, seedPosts = [], storage) {
  const resolvedStorage = resolveStorage(storage);
  if (resolvedStorage) {
    try {
      const raw = resolvedStorage.getItem(storageKeyFor(profileKey));
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return normalizePostList(parsed);
        }
      }
    } catch {
      // Fall back to seedPosts on malformed storage data.
    }
  }
  return normalizePostList(seedPosts);
}

export function addWallPost(
  profileKey,
  postInput,
  { seedPosts = [], storage } = {},
) {
  const current = getWallPosts(profileKey, seedPosts, storage);
  const text = typeof postInput?.text === "string" ? postInput.text.trim() : "";
  const photo = typeof postInput?.photo === "string" ? postInput.photo.trim() : "";
  if (!text && !photo) return current;

  const newPost = normalizePost({
    id: postInput?.id || generateId("wall-post"),
    authorKey: postInput?.authorKey,
    authorName: postInput?.authorName,
    authorAvatar: postInput?.authorAvatar,
    text,
    photo,
    createdAt: postInput?.createdAt || new Date().toISOString(),
    reactions: {},
    replies: [],
  });

  if (!newPost) return current;
  return persistPosts(profileKey, [newPost, ...current], storage);
}

export function addWallReply(
  profileKey,
  postId,
  replyInput,
  { seedPosts = [], storage } = {},
) {
  const current = getWallPosts(profileKey, seedPosts, storage);
  const text = typeof replyInput?.text === "string" ? replyInput.text.trim() : "";
  if (!text || !postId) return current;

  const targetIndex = current.findIndex((post) => post.id === postId);
  if (targetIndex === -1) return current;

  const newReply = normalizeReply({
    id: replyInput?.id || generateId("wall-reply"),
    authorKey: replyInput?.authorKey,
    authorName: replyInput?.authorName,
    authorAvatar: replyInput?.authorAvatar,
    text,
    createdAt: replyInput?.createdAt || new Date().toISOString(),
  });
  if (!newReply) return current;

  const next = current.map((post, index) =>
    index === targetIndex
      ? { ...post, replies: [...post.replies, newReply] }
      : post,
  );
  return persistPosts(profileKey, next, storage);
}

export function toggleWallReaction(
  profileKey,
  postId,
  emoji,
  actorKey,
  { seedPosts = [], storage } = {},
) {
  const current = getWallPosts(profileKey, seedPosts, storage);
  const normalizedActor =
    typeof actorKey === "string"
      ? actorKey.trim()
      : actorKey && typeof actorKey === "object"
        ? getProfileUserKey(actorKey)
        : "";
  if (
    !postId ||
    !normalizedActor ||
    !WALL_REACTION_EMOJIS.includes(emoji)
  ) {
    return current;
  }

  const targetIndex = current.findIndex((post) => post.id === postId);
  if (targetIndex === -1) return current;

  const next = current.map((post, index) => {
    if (index !== targetIndex) return post;
    const reactions = { ...post.reactions };
    const existing = Array.isArray(reactions[emoji]) ? reactions[emoji] : [];
    const hasReacted = existing.includes(normalizedActor);
    const updatedActors = hasReacted
      ? existing.filter((actor) => actor !== normalizedActor)
      : [...existing, normalizedActor];

    if (updatedActors.length > 0) {
      reactions[emoji] = updatedActors;
    } else {
      delete reactions[emoji];
    }
    return { ...post, reactions };
  });

  return persistPosts(profileKey, next, storage);
}

function normalizeActorKey(actorKey) {
  if (typeof actorKey === "string") return actorKey.trim();
  if (actorKey && typeof actorKey === "object") {
    return getProfileUserKey(actorKey);
  }
  return "";
}

export function canDeleteWallItem(item, actorKey, isProfileOwner = false) {
  if (!item || typeof item !== "object") return false;
  if (isProfileOwner) return true;
  const normalizedActor = normalizeActorKey(actorKey);
  const itemAuthor =
    typeof item.authorKey === "string" ? item.authorKey.trim() : "";
  return Boolean(normalizedActor && itemAuthor && normalizedActor === itemAuthor);
}

export function deleteWallPost(
  profileKey,
  postId,
  { actorKey, isProfileOwner = false, seedPosts = [], storage } = {},
) {
  const current = getWallPosts(profileKey, seedPosts, storage);
  const target = current.find((post) => post.id === postId);
  if (!target || !canDeleteWallItem(target, actorKey, isProfileOwner)) {
    return current;
  }
  const next = current.filter((post) => post.id !== postId);
  return persistPosts(profileKey, next, storage);
}

export function deleteWallReply(
  profileKey,
  postId,
  replyId,
  { actorKey, isProfileOwner = false, seedPosts = [], storage } = {},
) {
  const current = getWallPosts(profileKey, seedPosts, storage);
  const postIndex = current.findIndex((post) => post.id === postId);
  if (postIndex === -1) return current;

  const targetPost = current[postIndex];
  const targetReply = targetPost.replies.find((reply) => reply.id === replyId);
  if (!targetReply || !canDeleteWallItem(targetReply, actorKey, isProfileOwner)) {
    return current;
  }

  const next = current.map((post, index) =>
    index === postIndex
      ? {
          ...post,
          replies: post.replies.filter((reply) => reply.id !== replyId),
        }
      : post,
  );
  return persistPosts(profileKey, next, storage);
}

export function countWallComments(posts) {
  if (!Array.isArray(posts)) return 0;
  return posts.reduce(
    (total, post) =>
      total + 1 + (Array.isArray(post?.replies) ? post.replies.length : 0),
    0,
  );
}

export function formatRelativeTime(timestamp, now = Date.now()) {
  const parsed =
    typeof timestamp === "number"
      ? timestamp
      : typeof timestamp === "string" && timestamp.trim()
        ? Date.parse(timestamp)
        : Number.NaN;
  if (!Number.isFinite(parsed)) return "";

  const diffSeconds = Math.floor((now - parsed) / 1000);
  if (diffSeconds < 45) return "Just now";

  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) {
    const safeMinutes = Math.max(1, minutes);
    return `${safeMinutes} ${safeMinutes === 1 ? "minute" : "minutes"} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  }

  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days} ${days === 1 ? "day" : "days"} ago`;
  }

  const weeks = Math.floor(days / 7);
  if (days < 30) {
    return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
  }

  const months = Math.floor(days / 30);
  if (days < 365) {
    return `${months} ${months === 1 ? "month" : "months"} ago`;
  }

  const years = Math.floor(days / 365);
  return `${years} ${years === 1 ? "year" : "years"} ago`;
}

export function subscribeToProfileWall(onChange) {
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
