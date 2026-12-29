import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CornerUpLeft,
  Image as ImageIcon,
  MoreHorizontal,
  Send,
  SmilePlus,
  Trash2,
  X,
} from "lucide-react";
import { compressWallPhotoFile } from "../../data/imageCompression";
import { getProfileUserKey } from "../../data/profileStore";
import { StylishTextarea } from "../ui/StylishScroll";
import EmojiPickerPopover from "./EmojiPickerPopover";
import {
  WALL_REACTION_EMOJIS,
  addWallPost,
  addWallReply,
  canDeleteWallItem,
  countWallComments,
  deleteWallPost,
  deleteWallReply,
  formatRelativeTime,
  getWallPosts,
  subscribeToProfileWall,
  toggleWallReaction,
  toggleWallReplyReaction,
} from "../../data/profileWallStore";

function getInitials(name) {
  return (
    (name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

function MemberAvatar({
  avatar,
  name,
  sizeClass = "size-7",
  textClass = "text-[11px]",
}) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#FF7FC0] to-[#FF813E] font-rubik font-bold text-[#1A1A1A] ${sizeClass} ${textClass}`}
    >
      {avatar ? (
        <img alt={name} className="size-full object-cover" src={avatar} />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </div>
  );
}

function syncTextareaHeight(element) {
  if (!element) return;
  const previousHeight = element.offsetHeight;
  if (previousHeight > 0) {
    element.style.marginBottom = `${previousHeight}px`;
  }
  element.style.height = "0px";
  element.style.height = `${element.scrollHeight}px`;
  element.style.marginBottom = "";
}

function isSameReplyTarget(left, right) {
  if (!left || !right) return false;
  return (
    left.postId === right.postId &&
    (left.replyId || null) === (right.replyId || null)
  );
}

export default function ProfileWallCard(props) {
  return <ProfileWallCardInner key={props.profileKey || "wall"} {...props} />;
}

function ProfileWallCardInner({
  currentUser,
  isProfileOwner = false,
  onOpenProfile,
  profileKey,
  seedPosts = [],
}) {
  const actorKey = getProfileUserKey(currentUser);
  const actorName = (
    currentUser?.username ||
    currentUser?.name ||
    "Enjoint member"
  ).trim();
  const actorAvatar =
    typeof currentUser?.photo === "string" ? currentUser.photo : "";

  const [, setStoreRevision] = useState(0);
  const [draftText, setDraftText] = useState("");
  const [draftPhoto, setDraftPhoto] = useState("");
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);
  const [composerError, setComposerError] = useState("");
  const [showComposerEmoji, setShowComposerEmoji] = useState(false);

  // Active reply target: { postId, replyId: string | null, authorKey, authorName, authorAvatar } | null
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyPhoto, setReplyPhoto] = useState("");
  const [isCompressingReplyPhoto, setIsCompressingReplyPhoto] = useState(false);
  const [replyError, setReplyError] = useState("");
  const [showReplyEmoji, setShowReplyEmoji] = useState(false);

  const [reactionPickerKey, setReactionPickerKey] = useState(null);
  const [menuItemKey, setMenuItemKey] = useState(null);
  const [collapsedRepliesByPost, setCollapsedRepliesByPost] = useState({});
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const replyInputRef = useRef(null);
  const replyFileInputRef = useRef(null);
  const replyPhotoRequestRef = useRef(0);

  useEffect(() => {
    return subscribeToProfileWall(() => {
      setStoreRevision((revision) => revision + 1);
    });
  }, []);

  const posts = getWallPosts(profileKey, seedPosts);

  const activeReplyPostId = replyTarget?.postId || null;
  const activeReplyId = replyTarget?.replyId || null;

  useEffect(() => {
    if (activeReplyPostId) {
      replyInputRef.current?.focus();
    }
  }, [activeReplyPostId, activeReplyId]);

  useLayoutEffect(() => {
    const element = replyInputRef.current;
    if (!element) return undefined;

    syncTextareaHeight(element);

    if (typeof ResizeObserver === "undefined") return undefined;
    let lastWidth = element.clientWidth;
    const observer = new ResizeObserver(() => {
      const current = replyInputRef.current;
      if (!current) return;
      const nextWidth = current.clientWidth;
      if (nextWidth !== lastWidth) {
        lastWidth = nextWidth;
        syncTextareaHeight(current);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [activeReplyPostId, activeReplyId]);

  useLayoutEffect(() => {
    syncTextareaHeight(replyInputRef.current);
  }, [replyText, activeReplyPostId, activeReplyId]);

  useEffect(() => {
    const hasOpenPopover =
      showComposerEmoji ||
      showReplyEmoji ||
      Boolean(reactionPickerKey) ||
      Boolean(menuItemKey);
    if (!hasOpenPopover) return undefined;

    const handlePointerDown = (event) => {
      if (
        event.target instanceof Element &&
        event.target.closest("[data-wall-popover]")
      ) {
        return;
      }
      setShowComposerEmoji(false);
      setShowReplyEmoji(false);
      setReactionPickerKey(null);
      setMenuItemKey(null);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowComposerEmoji(false);
        setShowReplyEmoji(false);
        setReactionPickerKey(null);
        setMenuItemKey(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showComposerEmoji, showReplyEmoji, reactionPickerKey, menuItemKey]);

  useEffect(() => {
    if (!lightboxPhoto || typeof document === "undefined") return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLightboxPhoto(null);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxPhoto]);

  const handleOpenAuthorProfile = (item) => {
    if (!onOpenProfile || !item) return;
    onOpenProfile({
      id: item.authorKey,
      friendId: item.authorKey,
      username: item.authorName,
      name: item.authorName,
      photo: item.authorAvatar || null,
    });
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const totalComments = countWallComments(posts);
  const canSubmitPost = Boolean(draftText.trim() || draftPhoto);
  const canSubmitReply = Boolean(replyText.trim() || replyPhoto);

  const closeAllPopovers = () => {
    setShowComposerEmoji(false);
    setShowReplyEmoji(false);
    setReactionPickerKey(null);
    setMenuItemKey(null);
  };

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setComposerError("");
    setIsCompressingPhoto(true);
    try {
      const compressed = await compressWallPhotoFile(file);
      setDraftPhoto(compressed);
    } catch (error) {
      setComposerError(
        error instanceof Error ? error.message : "Could not attach photo.",
      );
    } finally {
      setIsCompressingPhoto(false);
    }
  };

  const insertEmojiIntoControl = (control, currentValue, setValue, emoji) => {
    if (
      control &&
      typeof control.selectionStart === "number" &&
      typeof control.selectionEnd === "number"
    ) {
      const start = control.selectionStart;
      const end = control.selectionEnd;
      const nextValue = `${currentValue.slice(0, start)}${emoji}${currentValue.slice(end)}`;
      setValue(nextValue);
      window.requestAnimationFrame(() => {
        control.focus();
        const cursor = start + emoji.length;
        control.setSelectionRange(cursor, cursor);
      });
    } else {
      setValue((current) => `${current}${emoji}`);
    }
  };

  const handleInsertComposerEmoji = (emoji) => {
    insertEmojiIntoControl(textareaRef.current, draftText, setDraftText, emoji);
  };

  const handleInsertReplyEmoji = (emoji) => {
    insertEmojiIntoControl(replyInputRef.current, replyText, setReplyText, emoji);
  };

  const handleSubmitPost = (event) => {
    event?.preventDefault();
    if (!canSubmitPost || isCompressingPhoto) return;

    const result = addWallPost(
      profileKey,
      {
        authorKey: actorKey,
        authorName: actorName,
        authorAvatar: actorAvatar,
        text: draftText,
        photo: draftPhoto,
      },
      { seedPosts },
    );
    if (!result.ok) {
      if (result.error) {
        setComposerError(result.error);
      }
      return;
    }

    setStoreRevision((revision) => revision + 1);
    setDraftText("");
    setDraftPhoto("");
    setComposerError("");
    setShowComposerEmoji(false);
  };

  const handleComposerKeyDown = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      handleSubmitPost(event);
    }
  };

  const resetReplyComposer = () => {
    replyPhotoRequestRef.current += 1;
    setReplyText("");
    setReplyPhoto("");
    setReplyError("");
    setIsCompressingReplyPhoto(false);
    setShowReplyEmoji(false);
  };

  const handleToggleReplyTarget = (nextTarget) => {
    closeAllPopovers();
    const isClosing = isSameReplyTarget(replyTarget, nextTarget);
    if (isClosing) {
      setReplyTarget(null);
      resetReplyComposer();
      return;
    }

    if (nextTarget.postId) {
      setCollapsedRepliesByPost((prev) => {
        if (!prev[nextTarget.postId]) return prev;
        const copy = { ...prev };
        delete copy[nextTarget.postId];
        return copy;
      });
    }
    setReplyTarget(nextTarget);
    resetReplyComposer();
  };

  const handleCancelReply = () => {
    setReplyTarget(null);
    resetReplyComposer();
  };

  const handleReplyPhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const requestId = replyPhotoRequestRef.current + 1;
    replyPhotoRequestRef.current = requestId;
    setReplyError("");
    setIsCompressingReplyPhoto(true);
    try {
      const compressed = await compressWallPhotoFile(file);
      if (replyPhotoRequestRef.current === requestId) {
        setReplyPhoto(compressed);
      }
    } catch (error) {
      if (replyPhotoRequestRef.current === requestId) {
        setReplyError(
          error instanceof Error ? error.message : "Could not attach photo.",
        );
      }
    } finally {
      if (replyPhotoRequestRef.current === requestId) {
        setIsCompressingReplyPhoto(false);
      }
    }
  };

  const handleSubmitReply = (event) => {
    event.preventDefault();
    if (!replyTarget || !canSubmitReply || isCompressingReplyPhoto) return;

    const result = addWallReply(
      profileKey,
      replyTarget.postId,
      {
        authorKey: actorKey,
        authorName: actorName,
        authorAvatar: actorAvatar,
        text: replyText,
        photo: replyPhoto,
        ...(replyTarget.replyId
          ? {
            replyToId: replyTarget.replyId,
            replyToAuthorKey: replyTarget.authorKey,
            replyToAuthorName: replyTarget.authorName,
            replyToAuthorAvatar: replyTarget.authorAvatar,
          }
          : {}),
      },
      { seedPosts },
    );
    if (!result.ok) {
      if (result.error) {
        setReplyError(result.error);
      }
      return;
    }
    setCollapsedRepliesByPost((prev) => {
      if (!prev[replyTarget.postId]) return prev;
      const copy = { ...prev };
      delete copy[replyTarget.postId];
      return copy;
    });
    setStoreRevision((revision) => revision + 1);
    resetReplyComposer();
    setReplyTarget(null);
  };

  const handleTogglePostReaction = (postId, emoji) => {
    const result = toggleWallReaction(profileKey, postId, emoji, actorKey, {
      seedPosts,
    });
    if (!result.ok && result.error) {
      setComposerError(result.error);
    } else if (result.ok) {
      setComposerError("");
    }
    setStoreRevision((revision) => revision + 1);
    setReactionPickerKey(null);
  };

  const handleToggleReplyReaction = (postId, replyId, emoji) => {
    const result = toggleWallReplyReaction(
      profileKey,
      postId,
      replyId,
      emoji,
      actorKey,
      { seedPosts },
    );
    if (!result.ok && result.error) {
      setComposerError(result.error);
    } else if (result.ok) {
      setComposerError("");
    }
    setStoreRevision((revision) => revision + 1);
    setReactionPickerKey(null);
  };

  const handleDeletePost = (postId) => {
    const result = deleteWallPost(profileKey, postId, {
      actorKey,
      isProfileOwner,
      seedPosts,
    });
    if (!result.ok && result.error) {
      setComposerError(result.error);
      return;
    }
    setComposerError("");
    setStoreRevision((revision) => revision + 1);
    setMenuItemKey(null);
    if (replyTarget?.postId === postId) {
      handleCancelReply();
    }
  };

  const handleDeleteReply = (postId, replyId) => {
    const result = deleteWallReply(profileKey, postId, replyId, {
      actorKey,
      isProfileOwner,
      seedPosts,
    });
    if (!result.ok && result.error) {
      setComposerError(result.error);
      return;
    }
    setComposerError("");
    setStoreRevision((revision) => revision + 1);
    setMenuItemKey(null);
    if (replyTarget?.postId === postId && replyTarget?.replyId === replyId) {
      handleCancelReply();
    }
  };

  const toggleCollapseReplies = (postId) => {
    setCollapsedRepliesByPost((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const renderReactionPills = (reactionsMap, onToggleEmoji, compact = false) => {
    const activeReactions = WALL_REACTION_EMOJIS.filter(
      (emoji) =>
        Array.isArray(reactionsMap?.[emoji]) && reactionsMap[emoji].length > 0,
    );
    if (activeReactions.length === 0) return null;

    return (
      <div
        className={`${compact ? "mt-2 pl-8" : "mt-2.5"} flex flex-wrap items-center gap-1.5`}
      >
        {activeReactions.map((emoji) => {
          const actors = reactionsMap[emoji];
          const hasReacted = actors.includes(actorKey);
          return (
            <button
              aria-label={`${emoji} reaction, ${actors.length}${hasReacted ? ", active" : ""}`}
              aria-pressed={hasReacted}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border ${compact ? "px-2 py-0.5 text-[11.5px]" : "px-2.5 py-0.5 text-[12px]"
                } font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${hasReacted
                  ? "border-[#B5467A] bg-[#FDF2F8] text-[#A12661] dark:border-[#6E2F54] dark:bg-[#2A1526] dark:text-[#F472B6]"
                  : "border-[#E5E7EB] bg-[#F4F4F6] text-[#374151] hover:border-[#F5D0E6] hover:bg-[#FFF7FB] dark:border-[#2D2C3D] dark:bg-[#1B1A26] dark:text-[#D4D4DF] dark:hover:border-[#6E2F54] dark:hover:bg-[#2A1526]"
                }`}
              key={emoji}
              onClick={() => onToggleEmoji(emoji)}
              type="button"
            >
              <span aria-hidden="true">{emoji}</span>
              <span>{actors.length}</span>
            </button>
          );
        })}
      </div>
    );
  };

  const renderInlineReplyComposer = (indentClass = "") => {
    if (!replyTarget) return null;

    return (
      <form
        className={`mt-3 ${indentClass} rounded-xl border border-[#F5D0E6] bg-[#FFF7FB] px-3 py-2.5 transition-colors focus-within:border-[#FF7FC0] dark:border-[#2C2A3B] dark:bg-[#181722] dark:focus-within:border-[#6E2F54]`}
        onSubmit={handleSubmitReply}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2 pl-8 text-[11.5px]">
          <span className="truncate text-[#777777] dark:text-[#848699]">
            Replying to{" "}
            <span className="font-semibold text-[#A12661] dark:text-[#F472B6]">
              @{replyTarget.authorName}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-start gap-2">
          <div className="mt-0.5 shrink-0">
            <MemberAvatar
              avatar={actorAvatar}
              name={actorName}
              sizeClass="size-6"
              textClass="text-[10px]"
            />
          </div>
          <textarea
            aria-label={`Write a reply to ${replyTarget.authorName}`}
            className="min-h-[28px] min-w-[140px] flex-1 resize-none overflow-hidden border-0 bg-transparent py-1 text-[13px] leading-[1.5] break-words wrap-anywhere text-[#262626] outline-none placeholder:text-[#9CA3AF] dark:text-[#F3F4F6] dark:placeholder:text-[#6E7085]"
            onChange={(event) => setReplyText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !showReplyEmoji) {
                event.preventDefault();
                handleCancelReply();
                return;
              }
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                handleSubmitReply(event);
              }
            }}
            placeholder={`Reply to ${replyTarget.authorName}...`}
            ref={replyInputRef}
            rows={1}
            value={replyText}
          />
          <div className="ml-auto flex shrink-0 items-center gap-1 self-end">
            <input
              accept="image/*"
              className="hidden"
              onChange={handleReplyPhotoChange}
              ref={replyFileInputRef}
              type="file"
            />
            <button
              aria-label={
                replyPhoto ? "Replace attached reply photo" : "Attach a photo to reply"
              }
              className={`flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${replyPhoto
                ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                : "text-[#52525B] hover:bg-[#FCE7F3]/70 hover:text-[#A12661] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                }`}
              disabled={isCompressingReplyPhoto}
              onClick={() => replyFileInputRef.current?.click()}
              title={
                replyPhoto
                  ? "Replace photo (1 photo max)"
                  : "Attach photo (1 photo max)"
              }
              type="button"
            >
              <ImageIcon aria-hidden="true" className="size-3.5" />
            </button>

            <div className="relative shrink-0" data-wall-popover="reply-emoji">
              <button
                aria-expanded={showReplyEmoji}
                aria-haspopup="menu"
                aria-label="Insert emoji into reply"
                className={`flex size-7 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${showReplyEmoji
                  ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                  : "text-[#52525B] hover:bg-[#FCE7F3]/70 hover:text-[#A12661] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                  }`}
                onClick={() => {
                  setShowComposerEmoji(false);
                  setReactionPickerKey(null);
                  setMenuItemKey(null);
                  setShowReplyEmoji((open) => !open);
                }}
                title="Insert emoji"
                type="button"
              >
                <SmilePlus aria-hidden="true" className="size-3.5" />
              </button>

              {showReplyEmoji && (
                <EmojiPickerPopover
                  align="right"
                  onSelect={handleInsertReplyEmoji}
                />
              )}
            </div>

            <button
              aria-label="Send reply"
              className={`flex size-7 shrink-0 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${canSubmitReply && !isCompressingReplyPhoto
                ? "cursor-pointer text-[#A12661] hover:bg-[#FCE7F3] dark:text-[#F472B6] dark:hover:bg-[#2A1526]"
                : "cursor-not-allowed text-[#9CA3AF] opacity-45 dark:text-[#6B7280]"
                }`}
              disabled={!canSubmitReply || isCompressingReplyPhoto}
              title="Send reply"
              type="submit"
            >
              <Send aria-hidden="true" className="size-3.5" />
            </button>
            <button
              aria-label="Cancel reply"
              className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#777777] transition hover:bg-black/5 hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] dark:text-[#848699] dark:hover:bg-white/10 dark:hover:text-[#F5F5F7]"
              onClick={handleCancelReply}
              title="Cancel"
              type="button"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        </div>

        {replyPhoto && (
          <div className="relative mt-2 ml-8 inline-block">
            <button
              aria-label="View attached reply photo larger"
              className="block cursor-zoom-in overflow-hidden rounded-lg border border-black/10 transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-white/10"
              onClick={() =>
                setLightboxPhoto({
                  src: replyPhoto,
                  alt: "Attached reply photo preview",
                  caption: "Attached reply photo preview",
                })
              }
              title="Click to view larger"
              type="button"
            >
              <img
                alt="Attached reply preview"
                className="h-[72px] w-[96px] object-cover"
                src={replyPhoto}
              />
            </button>
            <button
              aria-label="Remove attached reply photo"
              className="absolute top-1 right-1 flex size-5 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black/90 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0]"
              onClick={() => setReplyPhoto("")}
              title="Remove photo"
              type="button"
            >
              <X aria-hidden="true" className="size-3" />
            </button>
          </div>
        )}

        {(replyError || isCompressingReplyPhoto) && (
          <p
            className={`mt-1.5 pl-8 text-[11px] font-medium ${replyError
              ? "text-[#DC2626] dark:text-[#F87171]"
              : "text-[#777777] dark:text-[#848699]"
              }`}
            role={replyError ? "alert" : "status"}
          >
            {replyError || "Compressing photo..."}
          </p>
        )}
      </form>
    );
  };

  return (
    <section
      aria-label="Profile wall"
      className="rounded-[20px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.10)] sm:p-[22px] dark:border dark:border-[#242333] dark:bg-[#111118] dark:shadow-[0_16px_36px_rgba(0,0,0,0.42)]"
    >
      <div className="flex items-center justify-between gap-2.5">
        <h2 className="font-rubik text-[18px] font-bold text-[#18181B] sm:text-[19px] dark:text-[#F5F5F7]">
          Profile wall
        </h2>
        <span className="text-[12.5px] font-medium text-[#777777] dark:text-[#848699]">
          {totalComments} {totalComments === 1 ? "comment" : "comments"}
        </span>
      </div>

      {/* Rich Composer */}
      <form
        className="mt-4 rounded-xl border border-[#F5D0E6] bg-[#FFF7FB] p-3.5 transition-colors focus-within:border-[#FF7FC0] sm:p-4 dark:border-[#2C2A3B] dark:bg-[#181722] dark:focus-within:border-[#6E2F54]"
        onSubmit={handleSubmitPost}
      >
        <StylishTextarea
          aria-label="Write something kind on this wall"
          trackClassName="top-0.5 right-0 bottom-0.5"
          className="w-full resize-none border-0 bg-transparent text-[14px] leading-[1.55] text-[#262626] outline-none placeholder:text-[#9CA3AF] dark:text-[#F3F4F6] dark:placeholder:text-[#6E7085]"
          onChange={(event) => setDraftText(event.target.value)}
          onKeyDown={handleComposerKeyDown}
          placeholder="Write something kind on this wall..."
          ref={textareaRef}
          rows={3}
          value={draftText}
        />

        {draftPhoto && (
          <div className="relative mt-2.5 inline-block">
            <button
              aria-label="View attached photo larger"
              className="block cursor-zoom-in overflow-hidden rounded-lg border border-black/10 transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-white/10"
              onClick={() =>
                setLightboxPhoto({
                  src: draftPhoto,
                  alt: "Attached photo preview",
                  caption: "Attached photo preview",
                })
              }
              title="Click to view larger"
              type="button"
            >
              <img
                alt="Attached preview"
                className="h-[88px] w-[116px] object-cover"
                src={draftPhoto}
              />
            </button>
            <button
              aria-label="Remove attached photo"
              className="absolute top-1 right-1 flex size-5 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black/90 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0]"
              onClick={() => setDraftPhoto("")}
              title="Remove photo"
              type="button"
            >
              <X aria-hidden="true" className="size-3" />
            </button>
          </div>
        )}

        {(composerError || isCompressingPhoto) && (
          <p
            className={`mt-1.5 text-[11px] font-medium ${composerError
              ? "text-[#DC2626] dark:text-[#F87171]"
              : "text-[#777777] dark:text-[#848699]"
              }`}
            role={composerError ? "alert" : "status"}
          >
            {composerError || "Compressing photo..."}
          </p>
        )}

        <div className="mt-2.5 flex items-center gap-1">
          <input
            accept="image/*"
            className="hidden"
            onChange={handlePhotoChange}
            ref={fileInputRef}
            type="file"
          />

          <button
            aria-label={draftPhoto ? "Replace attached photo" : "Attach a photo"}
            className={`flex size-7 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${draftPhoto
              ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
              : "text-[#52525B] hover:bg-[#FCE7F3]/70 hover:text-[#A12661] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
              }`}
            disabled={isCompressingPhoto}
            onClick={() => fileInputRef.current?.click()}
            title={
              draftPhoto
                ? "Replace photo (1 photo max)"
                : "Attach photo (1 photo max)"
            }
            type="button"
          >
            <ImageIcon aria-hidden="true" className="size-3.5" />
          </button>

          <div className="relative" data-wall-popover="composer-emoji">
            <button
              aria-expanded={showComposerEmoji}
              aria-haspopup="menu"
              aria-label="Insert emoji"
              className={`flex size-7 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${showComposerEmoji
                ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                : "text-[#52525B] hover:bg-[#FCE7F3]/70 hover:text-[#A12661] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                }`}
              onClick={() => {
                setShowReplyEmoji(false);
                setReactionPickerKey(null);
                setMenuItemKey(null);
                setShowComposerEmoji((open) => !open);
              }}
              title="Insert emoji"
              type="button"
            >
              <SmilePlus aria-hidden="true" className="size-3.5" />
            </button>

            {showComposerEmoji && (
              <EmojiPickerPopover onSelect={handleInsertComposerEmoji} />
            )}
          </div>

          <button
            aria-label="Post comment"
            className={`flex size-7 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${canSubmitPost && !isCompressingPhoto
              ? "cursor-pointer text-[#A12661] hover:bg-[#FCE7F3] dark:text-[#F472B6] dark:hover:bg-[#2A1526]"
              : "cursor-not-allowed text-[#9CA3AF] opacity-45 dark:text-[#6B7280]"
              }`}
            disabled={!canSubmitPost || isCompressingPhoto}
            title="Post comment"
            type="submit"
          >
            <Send aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      </form>

      {/* Comments list */}
      {posts.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-[#EFE8EC] bg-[#FAF7F9] px-5 py-4 dark:border-[#292738] dark:bg-[#181722]">
          <p className="text-[13.5px] font-semibold text-[#18181B] dark:text-[#F5F5F7]">
            A little corner for real connection.
          </p>
          <p className="mt-1 text-[12.5px] text-[#777777] dark:text-[#848699]">
            Be kind. Share a memory, say hello, or wish a good day.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-5">
          {posts.map((post) => {
            const canDeletePost = canDeleteWallItem(
              post,
              actorKey,
              isProfileOwner,
            );
            const relativeTime = formatRelativeTime(post.createdAt);
            const postReplyTarget = {
              postId: post.id,
              replyId: null,
              authorKey: post.authorKey,
              authorName: post.authorName,
              authorAvatar: post.authorAvatar,
            };
            const isReplyingToRootPost = isSameReplyTarget(
              replyTarget,
              postReplyTarget,
            );
            const postReactionKey = `post:${post.id}`;
            const postMenuKey = `post:${post.id}`;
            const isRepliesCollapsed = Boolean(collapsedRepliesByPost[post.id]);

            return (
              <li className="min-w-0" key={post.id}>
                <div className="flex items-center gap-2.5">
                  {onOpenProfile ? (
                    <button
                      aria-label={`View ${post.authorName}'s profile`}
                      className="shrink-0 cursor-pointer rounded-full transition hover:opacity-85 hover:ring-2 hover:ring-[#FF7FC0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
                      onClick={() => handleOpenAuthorProfile(post)}
                      title={`View ${post.authorName}'s profile`}
                      type="button"
                    >
                      <MemberAvatar
                        avatar={post.authorAvatar}
                        name={post.authorName}
                        sizeClass="size-7"
                        textClass="text-[11px]"
                      />
                    </button>
                  ) : (
                    <MemberAvatar
                      avatar={post.authorAvatar}
                      name={post.authorName}
                      sizeClass="size-7"
                      textClass="text-[11px]"
                    />
                  )}
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    {onOpenProfile ? (
                      <button
                        className="max-w-full cursor-pointer truncate text-[13.5px] font-bold text-[#18181B] transition hover:text-[#A12661] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:text-[#F5F5F7] dark:hover:text-[#F472B6]"
                        onClick={() => handleOpenAuthorProfile(post)}
                        title={`View ${post.authorName}'s profile`}
                        type="button"
                      >
                        {post.authorName}
                      </button>
                    ) : (
                      <span className="truncate text-[13.5px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
                        {post.authorName}
                      </span>
                    )}
                    {relativeTime && (
                      <>
                        <span
                          aria-hidden="true"
                          className="text-[12.5px] text-[#9CA3AF] dark:text-[#6E7085]"
                        >
                          ·
                        </span>
                        <time
                          className="text-[12.5px] font-medium text-[#777777] dark:text-[#848699]"
                          dateTime={post.createdAt}
                        >
                          {relativeTime}
                        </time>
                      </>
                    )}
                  </div>
                </div>

                <div className="pl-[38px]">
                  {post.text && (
                    <p className="mt-1.5 whitespace-pre-wrap break-words wrap-anywhere text-[14px] leading-[1.55] text-[#262626] dark:text-[#D4D4DF]">
                      {post.text}
                    </p>
                  )}

                  {post.photo && (
                    <div className="mt-2.5">
                      <button
                        aria-label={`Open photo shared by ${post.authorName}`}
                        className="group relative inline-block max-w-full cursor-zoom-in overflow-hidden rounded-xl border border-black/5 transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-white/10"
                        onClick={() =>
                          setLightboxPhoto({
                            src: post.photo,
                            alt: `Shared by ${post.authorName}`,
                            caption: `Shared by ${post.authorName}`,
                          })
                        }
                        title="Click to view larger"
                        type="button"
                      >
                        <img
                          alt={`Shared by ${post.authorName}`}
                          className="max-h-[228px] max-w-full object-cover transition duration-200 group-hover:scale-[1.015] sm:max-w-[300px]"
                          src={post.photo}
                        />
                      </button>
                    </div>
                  )}

                  {renderReactionPills(post.reactions, (emoji) =>
                    handleTogglePostReaction(post.id, emoji),
                  )}

                  {/* Comment actions */}
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      aria-expanded={isReplyingToRootPost}
                      aria-label={`Reply to ${post.authorName}`}
                      className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${isReplyingToRootPost
                        ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                        : "bg-[#F4F4F6] text-[#52525B] hover:bg-[#FCE7F3] hover:text-[#A12661] dark:bg-[#1E1D2B] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                        }`}
                      onClick={() => handleToggleReplyTarget(postReplyTarget)}
                      title={`Reply to ${post.authorName}`}
                      type="button"
                    >
                      <CornerUpLeft aria-hidden="true" className="size-3.5" />
                      <span>Reply</span>
                    </button>

                    <div
                      className="relative"
                      data-wall-popover={`reaction-${post.id}`}
                    >
                      <button
                        aria-expanded={reactionPickerKey === postReactionKey}
                        aria-haspopup="menu"
                        aria-label={`React to ${post.authorName}'s comment`}
                        className={`flex size-7 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${reactionPickerKey === postReactionKey
                          ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                          : "bg-[#F4F4F6] text-[#52525B] hover:bg-[#FCE7F3] hover:text-[#A12661] dark:bg-[#1E1D2B] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                          }`}
                        onClick={() => {
                          setShowComposerEmoji(false);
                          setShowReplyEmoji(false);
                          setMenuItemKey(null);
                          setReactionPickerKey((current) =>
                            current === postReactionKey
                              ? null
                              : postReactionKey,
                          );
                        }}
                        title="Add reaction"
                        type="button"
                      >
                        <SmilePlus aria-hidden="true" className="size-3.5" />
                      </button>

                      {reactionPickerKey === postReactionKey && (
                        <div
                          aria-label="Choose a reaction"
                          className="absolute bottom-full left-0 z-20 mb-2 flex items-center gap-1 rounded-full border border-[#F3DCE9] bg-white px-2 py-1 shadow-[0_12px_30px_rgba(0,0,0,0.14)] dark:border-[#322C42] dark:bg-[#1A1925] dark:shadow-[0_14px_32px_rgba(0,0,0,0.5)]"
                          role="menu"
                        >
                          {WALL_REACTION_EMOJIS.map((emoji) => {
                            const active =
                              Array.isArray(post.reactions?.[emoji]) &&
                              post.reactions[emoji].includes(actorKey);
                            return (
                              <button
                                aria-label={`React with ${emoji}`}
                                className={`flex size-8 cursor-pointer items-center justify-center rounded-full text-[16px] transition hover:scale-110 ${active
                                  ? "bg-[#FDF2F8] ring-1 ring-[#B5467A] dark:bg-[#2A1526] dark:ring-[#6E2F54]"
                                  : "hover:bg-[#FFF0F7] dark:hover:bg-[#2A1526]"
                                  }`}
                                key={emoji}
                                onClick={() =>
                                  handleTogglePostReaction(post.id, emoji)
                                }
                                role="menuitem"
                                type="button"
                              >
                                {emoji}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {canDeletePost && (
                      <div
                        className="relative"
                        data-wall-popover={`menu-${post.id}`}
                      >
                        <button
                          aria-expanded={menuItemKey === postMenuKey}
                          aria-haspopup="menu"
                          aria-label="Comment options"
                          className={`flex size-7 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${menuItemKey === postMenuKey
                            ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                            : "bg-[#F4F4F6] text-[#52525B] hover:bg-[#FCE7F3] hover:text-[#A12661] dark:bg-[#1E1D2B] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                            }`}
                          onClick={() => {
                            setShowComposerEmoji(false);
                            setShowReplyEmoji(false);
                            setReactionPickerKey(null);
                            setMenuItemKey((current) =>
                              current === postMenuKey ? null : postMenuKey,
                            );
                          }}
                          title="More options"
                          type="button"
                        >
                          <MoreHorizontal
                            aria-hidden="true"
                            className="size-3.5"
                          />
                        </button>

                        {menuItemKey === postMenuKey && (
                          <div
                            className="absolute bottom-full left-0 z-20 mb-2 min-w-[148px] rounded-xl border border-[#ECEEF2] bg-white p-1 shadow-[0_12px_30px_rgba(0,0,0,0.14)] dark:border-[#322C42] dark:bg-[#1A1925] dark:shadow-[0_14px_32px_rgba(0,0,0,0.5)]"
                            role="menu"
                          >
                            <button
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-left text-[12.5px] font-medium text-[#DC2626] transition hover:bg-[#FEF2F2] dark:text-[#F87171] dark:hover:bg-[#2B171D]"
                              onClick={() => handleDeletePost(post.id)}
                              role="menuitem"
                              type="button"
                            >
                              <Trash2
                                aria-hidden="true"
                                className="size-3.5 shrink-0"
                              />
                              <span>Delete comment</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Inline reply composer when replying to top-level comment */}
                  {isReplyingToRootPost && renderInlineReplyComposer()}

                  {/* TikTok / Instagram style flat reply thread where every comment is replyable */}
                  {post.replies.length > 0 && (
                    <div className="mt-3.5">
                      {!isRepliesCollapsed && (
                        <ul className="space-y-3.5 border-l-2 border-[#F5D0E6] pl-3.5 dark:border-[#2C2A3B]">
                          {post.replies.map((reply) => {
                            const canDeleteReply = canDeleteWallItem(
                              reply,
                              actorKey,
                              isProfileOwner,
                            );
                            const replyTime = formatRelativeTime(
                              reply.createdAt,
                            );
                            const nestedReplyTarget = {
                              postId: post.id,
                              replyId: reply.id,
                              authorKey: reply.authorKey,
                              authorName: reply.authorName,
                              authorAvatar: reply.authorAvatar,
                            };
                            const isReplyingToThisReply = isSameReplyTarget(
                              replyTarget,
                              nestedReplyTarget,
                            );
                            const replyReactionKey = `reply:${post.id}:${reply.id}`;
                            const replyMenuKey = `reply:${post.id}:${reply.id}`;

                            return (
                              <li className="min-w-0" key={reply.id}>
                                <div className="flex items-center gap-2">
                                  {onOpenProfile ? (
                                    <button
                                      aria-label={`View ${reply.authorName}'s profile`}
                                      className="shrink-0 cursor-pointer rounded-full transition hover:opacity-85 hover:ring-2 hover:ring-[#FF7FC0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
                                      onClick={() =>
                                        handleOpenAuthorProfile(reply)
                                      }
                                      title={`View ${reply.authorName}'s profile`}
                                      type="button"
                                    >
                                      <MemberAvatar
                                        avatar={reply.authorAvatar}
                                        name={reply.authorName}
                                        sizeClass="size-6"
                                        textClass="text-[10px]"
                                      />
                                    </button>
                                  ) : (
                                    <MemberAvatar
                                      avatar={reply.authorAvatar}
                                      name={reply.authorName}
                                      sizeClass="size-6"
                                      textClass="text-[10px]"
                                    />
                                  )}

                                  <div className="flex min-w-0 flex-wrap items-center gap-1">
                                    {onOpenProfile ? (
                                      <button
                                        className="max-w-full cursor-pointer truncate text-[13px] font-bold text-[#18181B] transition hover:text-[#A12661] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:text-[#F5F5F7] dark:hover:text-[#F472B6]"
                                        onClick={() =>
                                          handleOpenAuthorProfile(reply)
                                        }
                                        title={`View ${reply.authorName}'s profile`}
                                        type="button"
                                      >
                                        {reply.authorName}
                                      </button>
                                    ) : (
                                      <span className="truncate text-[13px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
                                        {reply.authorName}
                                      </span>
                                    )}

                                    {reply.replyToAuthorName && (
                                      <>
                                        <ChevronRight
                                          aria-hidden="true"
                                          className="size-3.5 shrink-0 text-[#9CA3AF] dark:text-[#6E7085]"
                                        />
                                        {onOpenProfile ? (
                                          <button
                                            className="max-w-full cursor-pointer truncate text-[12.5px] font-semibold text-[#A12661] transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:text-[#F472B6]"
                                            onClick={() =>
                                              handleOpenAuthorProfile({
                                                authorKey:
                                                  reply.replyToAuthorKey ||
                                                  reply.replyToAuthorName,
                                                authorName:
                                                  reply.replyToAuthorName,
                                                authorAvatar:
                                                  reply.replyToAuthorAvatar ||
                                                  "",
                                              })
                                            }
                                            title={`Replying to ${reply.replyToAuthorName}`}
                                            type="button"
                                          >
                                            {reply.replyToAuthorName}
                                          </button>
                                        ) : (
                                          <span className="truncate text-[12.5px] font-semibold text-[#A12661] dark:text-[#F472B6]">
                                            {reply.replyToAuthorName}
                                          </span>
                                        )}
                                      </>
                                    )}

                                    {replyTime && (
                                      <>
                                        <span
                                          aria-hidden="true"
                                          className="text-[12px] text-[#9CA3AF] dark:text-[#6E7085]"
                                        >
                                          ·
                                        </span>
                                        <time
                                          className="text-[12px] font-medium text-[#777777] dark:text-[#848699]"
                                          dateTime={reply.createdAt}
                                        >
                                          {replyTime}
                                        </time>
                                      </>
                                    )}
                                  </div>
                                </div>

                                {reply.text && (
                                  <p className="mt-1 pl-8 whitespace-pre-wrap break-words wrap-anywhere text-[13px] leading-[1.5] text-[#262626] dark:text-[#D4D4DF]">
                                    {reply.text}
                                  </p>
                                )}

                                {reply.photo && (
                                  <div className="mt-2 pl-8">
                                    <button
                                      aria-label={`Open photo shared by ${reply.authorName}`}
                                      className="group relative inline-block max-w-full cursor-zoom-in overflow-hidden rounded-xl border border-black/5 transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-white/10"
                                      onClick={() =>
                                        setLightboxPhoto({
                                          src: reply.photo,
                                          alt: `Shared by ${reply.authorName}`,
                                          caption: `Shared by ${reply.authorName}`,
                                        })
                                      }
                                      title="Click to view larger"
                                      type="button"
                                    >
                                      <img
                                        alt={`Shared by ${reply.authorName}`}
                                        className="max-h-[188px] max-w-full object-cover transition duration-200 group-hover:scale-[1.015] sm:max-w-[240px]"
                                        src={reply.photo}
                                      />
                                    </button>
                                  </div>
                                )}

                                {renderReactionPills(
                                  reply.reactions,
                                  (emoji) =>
                                    handleToggleReplyReaction(
                                      post.id,
                                      reply.id,
                                      emoji,
                                    ),
                                  true,
                                )}

                                {/* Reply actions: Reply on anybody's comment, React, More/Delete */}
                                <div className="mt-2 flex items-center gap-1.5 pl-8">
                                  <button
                                    aria-expanded={isReplyingToThisReply}
                                    aria-label={`Reply to ${reply.authorName}`}
                                    className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[11.5px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${isReplyingToThisReply
                                      ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                                      : "bg-[#F4F4F6] text-[#52525B] hover:bg-[#FCE7F3] hover:text-[#A12661] dark:bg-[#1E1D2B] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                                      }`}
                                    onClick={() =>
                                      handleToggleReplyTarget(nestedReplyTarget)
                                    }
                                    title={`Reply to ${reply.authorName}`}
                                    type="button"
                                  >
                                    <CornerUpLeft
                                      aria-hidden="true"
                                      className="size-3"
                                    />
                                    <span>Reply</span>
                                  </button>

                                  <div
                                    className="relative"
                                    data-wall-popover={`reaction-reply-${reply.id}`}
                                  >
                                    <button
                                      aria-expanded={
                                        reactionPickerKey === replyReactionKey
                                      }
                                      aria-haspopup="menu"
                                      aria-label={`React to ${reply.authorName}'s reply`}
                                      className={`flex size-6 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${reactionPickerKey === replyReactionKey
                                        ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                                        : "bg-[#F4F4F6] text-[#52525B] hover:bg-[#FCE7F3] hover:text-[#A12661] dark:bg-[#1E1D2B] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                                        }`}
                                      onClick={() => {
                                        setShowComposerEmoji(false);
                                        setShowReplyEmoji(false);
                                        setMenuItemKey(null);
                                        setReactionPickerKey((current) =>
                                          current === replyReactionKey
                                            ? null
                                            : replyReactionKey,
                                        );
                                      }}
                                      title="Add reaction"
                                      type="button"
                                    >
                                      <SmilePlus
                                        aria-hidden="true"
                                        className="size-3"
                                      />
                                    </button>

                                    {reactionPickerKey === replyReactionKey && (
                                      <div
                                        aria-label="Choose a reaction"
                                        className="absolute bottom-full left-0 z-20 mb-2 flex items-center gap-1 rounded-full border border-[#F3DCE9] bg-white px-2 py-1 shadow-[0_12px_30px_rgba(0,0,0,0.14)] dark:border-[#322C42] dark:bg-[#1A1925] dark:shadow-[0_14px_32px_rgba(0,0,0,0.5)]"
                                        role="menu"
                                      >
                                        {WALL_REACTION_EMOJIS.map((emoji) => {
                                          const active =
                                            Array.isArray(
                                              reply.reactions?.[emoji],
                                            ) &&
                                            reply.reactions[emoji].includes(
                                              actorKey,
                                            );
                                          return (
                                            <button
                                              aria-label={`React with ${emoji}`}
                                              className={`flex size-8 cursor-pointer items-center justify-center rounded-full text-[16px] transition hover:scale-110 ${active
                                                ? "bg-[#FDF2F8] ring-1 ring-[#B5467A] dark:bg-[#2A1526] dark:ring-[#6E2F54]"
                                                : "hover:bg-[#FFF0F7] dark:hover:bg-[#2A1526]"
                                                }`}
                                              key={emoji}
                                              onClick={() =>
                                                handleToggleReplyReaction(
                                                  post.id,
                                                  reply.id,
                                                  emoji,
                                                )
                                              }
                                              role="menuitem"
                                              type="button"
                                            >
                                              {emoji}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>

                                  {canDeleteReply && (
                                    <div
                                      className="relative"
                                      data-wall-popover={`menu-reply-${reply.id}`}
                                    >
                                      <button
                                        aria-expanded={
                                          menuItemKey === replyMenuKey
                                        }
                                        aria-haspopup="menu"
                                        aria-label={`Reply options for ${reply.authorName}`}
                                        className={`flex size-6 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${menuItemKey === replyMenuKey
                                          ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                                          : "bg-[#F4F4F6] text-[#52525B] hover:bg-[#FCE7F3] hover:text-[#A12661] dark:bg-[#1E1D2B] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                                          }`}
                                        onClick={() => {
                                          setShowComposerEmoji(false);
                                          setShowReplyEmoji(false);
                                          setReactionPickerKey(null);
                                          setMenuItemKey((current) =>
                                            current === replyMenuKey
                                              ? null
                                              : replyMenuKey,
                                          );
                                        }}
                                        title="More options"
                                        type="button"
                                      >
                                        <MoreHorizontal
                                          aria-hidden="true"
                                          className="size-3"
                                        />
                                      </button>

                                      {menuItemKey === replyMenuKey && (
                                        <div
                                          className="absolute bottom-full left-0 z-20 mb-2 min-w-[138px] rounded-xl border border-[#ECEEF2] bg-white p-1 shadow-[0_12px_30px_rgba(0,0,0,0.14)] dark:border-[#322C42] dark:bg-[#1A1925] dark:shadow-[0_14px_32px_rgba(0,0,0,0.5)]"
                                          role="menu"
                                        >
                                          <button
                                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-left text-[12px] font-medium text-[#DC2626] transition hover:bg-[#FEF2F2] dark:text-[#F87171] dark:hover:bg-[#2B171D]"
                                            onClick={() =>
                                              handleDeleteReply(
                                                post.id,
                                                reply.id,
                                              )
                                            }
                                            role="menuitem"
                                            type="button"
                                          >
                                            <Trash2
                                              aria-hidden="true"
                                              className="size-3.5 shrink-0"
                                            />
                                            <span>Delete reply</span>
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>

                                {/* Inline reply composer directly beneath the specific reply being answered */}
                                {isReplyingToThisReply &&
                                  renderInlineReplyComposer("ml-8")}
                              </li>
                            );
                          })}
                        </ul>
                      )}

                      <button
                        aria-expanded={!isRepliesCollapsed}
                        className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-[#777777] transition hover:text-[#A12661] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:text-[#848699] dark:hover:text-[#F472B6]"
                        onClick={() => toggleCollapseReplies(post.id)}
                        type="button"
                      >
                        <span
                          aria-hidden="true"
                          className="inline-block h-[1.5px] w-5 rounded-full bg-[#D8C5D0] dark:bg-[#38344A]"
                        />
                        {isRepliesCollapsed ? (
                          <>
                            <span>
                              View {post.replies.length}{" "}
                              {post.replies.length === 1 ? "reply" : "replies"}
                            </span>
                            <ChevronDown
                              aria-hidden="true"
                              className="size-3.5"
                            />
                          </>
                        ) : (
                          <>
                            <span>Hide replies</span>
                            <ChevronUp
                              aria-hidden="true"
                              className="size-3.5"
                            />
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {lightboxPhoto &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            aria-label={lightboxPhoto.alt || "Enlarged photo"}
            aria-modal="true"
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/82 p-4 backdrop-blur-xs sm:p-8"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setLightboxPhoto(null);
              }
            }}
            role="dialog"
          >
            <button
              aria-label="Close enlarged photo"
              className="fixed top-4 right-4 z-[95] inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white shadow-lg transition hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] sm:top-6 sm:right-6"
              onClick={() => setLightboxPhoto(null)}
              title="Close (Esc)"
              type="button"
            >
              <X aria-hidden="true" className="size-5" strokeWidth={2.2} />
            </button>

            <figure className="flex max-h-full max-w-full flex-col items-center">
              <img
                alt={lightboxPhoto.alt}
                className="max-h-[84vh] max-w-[92vw] rounded-2xl border border-white/10 bg-[#111118] object-contain shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
                src={lightboxPhoto.src}
              />
              {lightboxPhoto.caption && (
                <figcaption className="mt-3 text-center text-[13px] font-medium text-white/85">
                  {lightboxPhoto.caption}
                </figcaption>
              )}
            </figure>
          </div>,
          document.body,
        )}
    </section>
  );
}
