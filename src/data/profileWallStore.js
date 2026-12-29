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

const SKIN_TONE_MODIFIERS_REGEX = /[\u{1F3FB}-\u{1F3FF}]/gu;

function resolveWallReactionEmoji(rawEmoji) {
  if (typeof rawEmoji !== "string") return "";
  const stripped = rawEmoji.trim().replace(SKIN_TONE_MODIFIERS_REGEX, "");
  if (WALL_REACTION_EMOJIS.includes(stripped)) return stripped;
  const withoutVariation = stripped.replace(/\uFE0F/g, "");
  return (
    WALL_REACTION_EMOJIS.find(
      (candidate) => candidate.replace(/\uFE0F/g, "") === withoutVariation,
    ) || ""
  );
}

function appendUniqueActors(normalized, emoji, actors) {
  const existing = Array.isArray(normalized[emoji]) ? normalized[emoji] : [];
  const merged = [
    ...new Set([
      ...existing,
      ...actors
        .map((actor) =>
          actor === null || actor === undefined ? "" : String(actor).trim(),
        )
        .filter(Boolean),
    ]),
  ];
  if (merged.length > 0) {
    normalized[emoji] = merged;
  }
}

function normalizeReactions(rawReactions) {
  if (!rawReactions || typeof rawReactions !== "object") {
    return {};
  }

  const normalized = {};

  if (Array.isArray(rawReactions)) {
    for (const entry of rawReactions) {
      if (!entry || typeof entry !== "object") continue;
      const emoji = resolveWallReactionEmoji(entry.emoji);
      if (!emoji) continue;
      if (Array.isArray(entry.actors)) {
        appendUniqueActors(normalized, emoji, entry.actors);
      } else if (
        typeof entry.count === "number" &&
        Number.isInteger(entry.count) &&
        entry.count > 0
      ) {
        const start = normalized[emoji]?.length || 0;
        const synthetic = Array.from(
          { length: entry.count },
          (_, index) => `seed-reactor-${emoji}-${start + index + 1}`,
        );
        appendUniqueActors(normalized, emoji, synthetic);
      }
    }
    return normalized;
  }

  for (const [rawEmoji, value] of Object.entries(rawReactions)) {
    const emoji = resolveWallReactionEmoji(rawEmoji);
    if (!emoji) continue;
    if (Array.isArray(value)) {
      appendUniqueActors(normalized, emoji, value);
    } else if (typeof value === "number" && Number.isInteger(value) && value > 0) {
      const start = normalized[emoji]?.length || 0;
      const synthetic = Array.from(
        { length: value },
        (_, index) => `seed-reactor-${emoji}-${start + index + 1}`,
      );
      appendUniqueActors(normalized, emoji, synthetic);
    }
  }
  return normalized;
}

function normalizeReply(raw, index = 0) {
  if (!raw || typeof raw !== "object") return null;
  const text = typeof raw.text === "string" ? raw.text.trim() : "";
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

  const replyToId =
    typeof raw.replyToId === "string" && raw.replyToId.trim()
      ? raw.replyToId.trim()
      : "";
  const replyToAuthorName =
    typeof raw.replyToAuthorName === "string"
      ? raw.replyToAuthorName.trim()
      : "";
  const replyToAuthorKey =
    raw.replyToAuthorKey || replyToAuthorName
      ? getProfileUserKey(raw.replyToAuthorKey ?? replyToAuthorName)
      : "";
  const replyToAuthorAvatar =
    typeof raw.replyToAuthorAvatar === "string"
      ? raw.replyToAuthorAvatar.trim()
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
    photo,
    createdAt: normalizeIsoTimestamp(raw.createdAt),
    reactions: normalizeReactions(raw.reactions),
    replyToId,
    replyToAuthorKey,
    replyToAuthorName,
    replyToAuthorAvatar,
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

function isQuotaExceededError(error) {
  return (
    error?.name === "QuotaExceededError" ||
    error?.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    error?.code === 22 ||
    error?.code === 1014 ||
    /quota/i.test(String(error?.message || ""))
  );
}

function persistPosts(profileKey, posts, storage) {
  const key = getProfileUserKey(profileKey);
  const resolvedStorage = resolveStorage(storage);
  if (resolvedStorage) {
    try {
      resolvedStorage.setItem(storageKeyFor(key), JSON.stringify(posts));
    } catch (error) {
      return {
        ok: false,
        posts,
        error: isQuotaExceededError(error)
          ? "Browser storage is full. Try removing the photo or deleting older wall comments."
          : "Could not save changes to the profile wall in this browser.",
      };
    }
  }
  notifyWallChanged(key);
  return { ok: true, posts, error: "" };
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
  if (!text && !photo) return { ok: false, posts: current, error: "" };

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

  if (!newPost) return { ok: false, posts: current, error: "" };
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
  const photo = typeof replyInput?.photo === "string" ? replyInput.photo.trim() : "";
  if ((!text && !photo) || !postId) return { ok: false, posts: current, error: "" };

  const targetIndex = current.findIndex((post) => post.id === postId);
  if (targetIndex === -1) return { ok: false, posts: current, error: "" };

  const targetPost = current[targetIndex];
  const requestedReplyToId =
    typeof replyInput?.replyToId === "string" && replyInput.replyToId.trim()
      ? replyInput.replyToId.trim()
      : "";
  const targetReply = requestedReplyToId
    ? targetPost.replies.find((reply) => reply.id === requestedReplyToId) || null
    : null;

  const replyToAuthorName =
    (typeof replyInput?.replyToAuthorName === "string" &&
      replyInput.replyToAuthorName.trim()) ||
    targetReply?.authorName ||
    "";
  const replyToAuthorKey =
    replyInput?.replyToAuthorKey ||
    targetReply?.authorKey ||
    replyToAuthorName ||
    "";
  const replyToAuthorAvatar =
    (typeof replyInput?.replyToAuthorAvatar === "string" &&
      replyInput.replyToAuthorAvatar.trim()) ||
    targetReply?.authorAvatar ||
    "";

  const newReply = normalizeReply({
    id: replyInput?.id || generateId("wall-reply"),
    authorKey: replyInput?.authorKey,
    authorName: replyInput?.authorName,
    authorAvatar: replyInput?.authorAvatar,
    text,
    photo,
    createdAt: replyInput?.createdAt || new Date().toISOString(),
    reactions: {},
    replyToId: targetReply ? targetReply.id : requestedReplyToId,
    replyToAuthorKey: replyToAuthorName ? replyToAuthorKey : "",
    replyToAuthorName,
    replyToAuthorAvatar: replyToAuthorName ? replyToAuthorAvatar : "",
  });
  if (!newReply) return { ok: false, posts: current, error: "" };

  const next = current.map((post, index) =>
    index === targetIndex
      ? { ...post, replies: [...post.replies, newReply] }
      : post,
  );
  return persistPosts(profileKey, next, storage);
}

function applyReactionToggle(reactionsMap, normalizedEmoji, normalizedActor) {
  const reactions = { ...reactionsMap };
  const existing = Array.isArray(reactions[normalizedEmoji])
    ? reactions[normalizedEmoji]
    : [];
  const hasReacted = existing.includes(normalizedActor);
  const updatedActors = hasReacted
    ? existing.filter((actor) => actor !== normalizedActor)
    : [...existing, normalizedActor];

  if (updatedActors.length > 0) {
    reactions[normalizedEmoji] = updatedActors;
  } else {
    delete reactions[normalizedEmoji];
  }
  return reactions;
}

export function toggleWallReaction(
  profileKey,
  postId,
  emoji,
  actorKey,
  { seedPosts = [], storage } = {},
) {
  const current = getWallPosts(profileKey, seedPosts, storage);
  const normalizedEmoji = resolveWallReactionEmoji(emoji);
  const normalizedActor = normalizeActorKey(actorKey);
  if (!postId || !normalizedActor || !normalizedEmoji) {
    return { ok: false, posts: current, error: "" };
  }

  const targetIndex = current.findIndex((post) => post.id === postId);
  if (targetIndex === -1) return { ok: false, posts: current, error: "" };

  const next = current.map((post, index) =>
    index === targetIndex
      ? {
          ...post,
          reactions: applyReactionToggle(
            post.reactions,
            normalizedEmoji,
            normalizedActor,
          ),
        }
      : post,
  );

  return persistPosts(profileKey, next, storage);
}

export function toggleWallReplyReaction(
  profileKey,
  postId,
  replyId,
  emoji,
  actorKey,
  { seedPosts = [], storage } = {},
) {
  const current = getWallPosts(profileKey, seedPosts, storage);
  const normalizedEmoji = resolveWallReactionEmoji(emoji);
  const normalizedActor = normalizeActorKey(actorKey);
  if (!postId || !replyId || !normalizedActor || !normalizedEmoji) {
    return { ok: false, posts: current, error: "" };
  }

  const postIndex = current.findIndex((post) => post.id === postId);
  if (postIndex === -1) return { ok: false, posts: current, error: "" };

  const targetPost = current[postIndex];
  const replyIndex = targetPost.replies.findIndex((reply) => reply.id === replyId);
  if (replyIndex === -1) return { ok: false, posts: current, error: "" };

  const next = current.map((post, pIdx) =>
    pIdx === postIndex
      ? {
          ...post,
          replies: post.replies.map((reply, rIdx) =>
            rIdx === replyIndex
              ? {
                  ...reply,
                  reactions: applyReactionToggle(
                    reply.reactions,
                    normalizedEmoji,
                    normalizedActor,
                  ),
                }
              : reply,
          ),
        }
      : post,
  );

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
    return { ok: false, posts: current, error: "" };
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
  if (postIndex === -1) return { ok: false, posts: current, error: "" };

  const targetPost = current[postIndex];
  const targetReply = targetPost.replies.find((reply) => reply.id === replyId);
  if (!targetReply || !canDeleteWallItem(targetReply, actorKey, isProfileOwner)) {
    return { ok: false, posts: current, error: "" };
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
