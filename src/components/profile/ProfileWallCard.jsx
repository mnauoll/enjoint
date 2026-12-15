import { useEffect, useRef, useState } from "react";
import {
  CornerUpLeft,
  Image as ImageIcon,
  MoreHorizontal,
  Send,
  SmilePlus,
  Trash2,
  X,
} from "lucide-react";
import { getProfileUserKey } from "../../data/profileStore";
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
} from "../../data/profileWallStore";

const COMPOSER_EMOJIS = [
  ...WALL_REACTION_EMOJIS,
  "✨",
  "🙌",
  "☕",
  "😊",
];

const MAX_PHOTO_DIMENSION = 720;
const PHOTO_QUALITY = 0.8;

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

function compressWallPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type || !file.type.startsWith("image/")) {
      reject(new Error("Please choose a valid image file."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) {
        reject(new Error("Could not load the selected image."));
        return;
      }

      const image = new window.Image();
      image.onerror = () => reject(new Error("Unsupported image format."));
      image.onload = () => {
        try {
          const { naturalWidth: width, naturalHeight: height } = image;
          if (!width || !height) {
            resolve(dataUrl);
            return;
          }

          const longestSide = Math.max(width, height);
          const scale =
            longestSide > MAX_PHOTO_DIMENSION
              ? MAX_PHOTO_DIMENSION / longestSide
              : 1;
          const targetWidth = Math.max(1, Math.round(width * scale));
          const targetHeight = Math.max(1, Math.round(height * scale));

          const canvas = document.createElement("canvas");
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(dataUrl);
            return;
          }

          ctx.drawImage(image, 0, 0, targetWidth, targetHeight);
          const webpUrl = canvas.toDataURL("image/webp", PHOTO_QUALITY);
          if (webpUrl.startsWith("data:image/webp")) {
            resolve(webpUrl);
            return;
          }
          resolve(canvas.toDataURL("image/jpeg", PHOTO_QUALITY));
        } catch {
          reject(new Error("Could not process the selected image."));
        }
      };
      image.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function MemberAvatar({ avatar, name, sizeClass = "size-7", textClass = "text-[11px]" }) {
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

export default function ProfileWallCard(props) {
  return <ProfileWallCardInner key={props.profileKey || "wall"} {...props} />;
}

function ProfileWallCardInner({
  currentUser,
  isProfileOwner = false,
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

  const [replyingToPostId, setReplyingToPostId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [reactionPickerPostId, setReactionPickerPostId] = useState(null);
  const [menuPostId, setMenuPostId] = useState(null);

  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const replyInputRef = useRef(null);

  useEffect(() => {
    return subscribeToProfileWall(() => {
      setStoreRevision((revision) => revision + 1);
    });
  }, []);

  const posts = getWallPosts(profileKey, seedPosts);

  useEffect(() => {
    if (replyingToPostId) {
      replyInputRef.current?.focus();
    }
  }, [replyingToPostId]);

  useEffect(() => {
    const hasOpenPopover =
      showComposerEmoji ||
      Boolean(reactionPickerPostId) ||
      Boolean(menuPostId);
    if (!hasOpenPopover) return undefined;

    const handlePointerDown = (event) => {
      if (event.target instanceof Element && event.target.closest("[data-wall-popover]")) {
        return;
      }
      setShowComposerEmoji(false);
      setReactionPickerPostId(null);
      setMenuPostId(null);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowComposerEmoji(false);
        setReactionPickerPostId(null);
        setMenuPostId(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showComposerEmoji, reactionPickerPostId, menuPostId]);

  const totalComments = countWallComments(posts);
  const canSubmitPost = Boolean(draftText.trim() || draftPhoto);

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setComposerError("");
    setIsCompressingPhoto(true);
    try {
      const compressed = await compressWallPhoto(file);
      setDraftPhoto(compressed);
    } catch (error) {
      setComposerError(
        error instanceof Error ? error.message : "Could not attach photo.",
      );
    } finally {
      setIsCompressingPhoto(false);
    }
  };

  const handleInsertComposerEmoji = (emoji) => {
    const textarea = textareaRef.current;
    if (
      textarea &&
      typeof textarea.selectionStart === "number" &&
      typeof textarea.selectionEnd === "number"
    ) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const nextValue = `${draftText.slice(0, start)}${emoji}${draftText.slice(end)}`;
      setDraftText(nextValue);
      window.requestAnimationFrame(() => {
        textarea.focus();
        const cursor = start + emoji.length;
        textarea.setSelectionRange(cursor, cursor);
      });
    } else {
      setDraftText((current) => `${current}${emoji}`);
    }
    setShowComposerEmoji(false);
  };

  const handleSubmitPost = (event) => {
    event?.preventDefault();
    if (!canSubmitPost || isCompressingPhoto) return;

    addWallPost(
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

  const handleToggleReply = (postId) => {
    setReactionPickerPostId(null);
    setMenuPostId(null);
    setReplyingToPostId((current) => {
      const next = current === postId ? null : postId;
      setReplyText("");
      return next;
    });
  };

  const handleSubmitReply = (event, postId) => {
    event.preventDefault();
    if (!replyText.trim()) return;

    addWallReply(
      profileKey,
      postId,
      {
        authorKey: actorKey,
        authorName: actorName,
        authorAvatar: actorAvatar,
        text: replyText,
      },
      { seedPosts },
    );
    setStoreRevision((revision) => revision + 1);
    setReplyText("");
    setReplyingToPostId(null);
  };

  const handleToggleReaction = (postId, emoji) => {
    toggleWallReaction(profileKey, postId, emoji, actorKey, { seedPosts });
    setStoreRevision((revision) => revision + 1);
    setReactionPickerPostId(null);
  };

  const handleDeletePost = (postId) => {
    deleteWallPost(profileKey, postId, {
      actorKey,
      isProfileOwner,
      seedPosts,
    });
    setStoreRevision((revision) => revision + 1);
    setMenuPostId(null);
    if (replyingToPostId === postId) {
      setReplyingToPostId(null);
      setReplyText("");
    }
  };

  const handleDeleteReply = (postId, replyId) => {
    deleteWallReply(profileKey, postId, replyId, {
      actorKey,
      isProfileOwner,
      seedPosts,
    });
    setStoreRevision((revision) => revision + 1);
  };

  return (
    <section
      aria-label="Profile wall"
      className="rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.10)] sm:p-7 dark:border dark:border-[#242333] dark:bg-[#111118] dark:shadow-[0_16px_36px_rgba(0,0,0,0.42)]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-rubik text-[22px] font-bold text-[#18181B] sm:text-[24px] dark:text-[#F5F5F7]">
          Profile wall
        </h2>
        <span className="text-[13px] font-medium text-[#777777] dark:text-[#848699]">
          {totalComments} {totalComments === 1 ? "comment" : "comments"}
        </span>
      </div>

      {/* Rich Composer */}
      <form
        className="mt-5 rounded-2xl border border-[#F5D0E6] bg-[#FFF7FB] p-4 transition-colors focus-within:border-[#FF7FC0] sm:p-5 dark:border-[#2C2A3B] dark:bg-[#181722] dark:focus-within:border-[#6E2F54]"
        onSubmit={handleSubmitPost}
      >
        <textarea
          aria-label="Write something kind on this wall"
          className="w-full resize-none border-0 bg-transparent text-[14px] leading-[1.5] text-[#262626] outline-none placeholder:text-[#9CA3AF] dark:text-[#F3F4F6] dark:placeholder:text-[#6E7085]"
          onChange={(event) => setDraftText(event.target.value)}
          onKeyDown={handleComposerKeyDown}
          placeholder="Write something kind on this wall..."
          ref={textareaRef}
          rows={3}
          value={draftText}
        />

        {draftPhoto && (
          <div className="relative mt-3 inline-block">
            <img
              alt="Attached preview"
              className="h-[110px] w-[146px] rounded-xl border border-black/10 object-cover dark:border-white/10"
              src={draftPhoto}
            />
            <button
              aria-label="Remove attached photo"
              className="absolute top-1.5 right-1.5 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black/90 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0]"
              onClick={() => setDraftPhoto("")}
              title="Remove photo"
              type="button"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        )}

        {(composerError || isCompressingPhoto) && (
          <p
            className={`mt-2 text-[12px] font-medium ${
              composerError
                ? "text-[#DC2626] dark:text-[#F87171]"
                : "text-[#777777] dark:text-[#848699]"
            }`}
          >
            {composerError || "Compressing photo..."}
          </p>
        )}

        <div className="mt-3 flex items-center gap-1.5">
          <input
            accept="image/*"
            className="hidden"
            onChange={handlePhotoChange}
            ref={fileInputRef}
            type="file"
          />

          <button
            aria-label={draftPhoto ? "Replace attached photo" : "Attach a photo"}
            className={`flex size-8 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${
              draftPhoto
                ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                : "text-[#52525B] hover:bg-[#FCE7F3]/70 hover:text-[#A12661] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
            }`}
            disabled={isCompressingPhoto}
            onClick={() => fileInputRef.current?.click()}
            title={draftPhoto ? "Replace photo (1 photo max)" : "Attach photo (1 photo max)"}
            type="button"
          >
            <ImageIcon aria-hidden="true" className="size-[18px]" />
          </button>

          <div className="relative" data-wall-popover="composer-emoji">
            <button
              aria-expanded={showComposerEmoji}
              aria-haspopup="menu"
              aria-label="Insert emoji"
              className={`flex size-8 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${
                showComposerEmoji
                  ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                  : "text-[#52525B] hover:bg-[#FCE7F3]/70 hover:text-[#A12661] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
              }`}
              onClick={() => {
                setReactionPickerPostId(null);
                setMenuPostId(null);
                setShowComposerEmoji((open) => !open);
              }}
              title="Insert emoji"
              type="button"
            >
              <SmilePlus aria-hidden="true" className="size-[18px]" />
            </button>

            {showComposerEmoji && (
              <div
                aria-label="Choose emoji to insert"
                className="absolute bottom-full left-0 z-20 mb-2 flex flex-wrap items-center gap-1 rounded-2xl border border-[#F3DCE9] bg-white p-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.14)] dark:border-[#322C42] dark:bg-[#1A1925] dark:shadow-[0_14px_32px_rgba(0,0,0,0.5)]"
                role="menu"
              >
                {COMPOSER_EMOJIS.map((emoji) => (
                  <button
                    aria-label={`Insert ${emoji}`}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full text-[17px] transition hover:scale-110 hover:bg-[#FFF0F7] dark:hover:bg-[#2A1526]"
                    key={emoji}
                    onClick={() => handleInsertComposerEmoji(emoji)}
                    role="menuitem"
                    type="button"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            aria-label="Post comment"
            className={`flex size-8 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${
              canSubmitPost && !isCompressingPhoto
                ? "cursor-pointer text-[#A12661] hover:bg-[#FCE7F3] dark:text-[#F472B6] dark:hover:bg-[#2A1526]"
                : "cursor-not-allowed text-[#9CA3AF] opacity-45 dark:text-[#6B7280]"
            }`}
            disabled={!canSubmitPost || isCompressingPhoto}
            title="Post comment"
            type="submit"
          >
            <Send aria-hidden="true" className="size-[17px]" />
          </button>
        </div>
      </form>

      {/* Comments list */}
      {posts.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#EFE8EC] bg-[#FAF7F9] px-5 py-4 dark:border-[#292738] dark:bg-[#181722]">
          <p className="text-[14px] font-semibold text-[#18181B] dark:text-[#F5F5F7]">
            A little corner for real connection.
          </p>
          <p className="mt-1 text-[13px] text-[#777777] dark:text-[#848699]">
            Be kind. Share a memory, say hello, or make the next plan.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-6">
          {posts.map((post) => {
            const canDeletePost = canDeleteWallItem(post, actorKey, isProfileOwner);
            const activeReactions = WALL_REACTION_EMOJIS.filter(
              (emoji) => Array.isArray(post.reactions?.[emoji]) && post.reactions[emoji].length > 0,
            );
            const relativeTime = formatRelativeTime(post.createdAt);

            return (
              <li className="min-w-0" key={post.id}>
                <div className="flex items-center gap-2.5">
                  <MemberAvatar
                    avatar={post.authorAvatar}
                    name={post.authorName}
                    sizeClass="size-7"
                    textClass="text-[11px]"
                  />
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <span className="truncate text-[14px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
                      {post.authorName}
                    </span>
                    {relativeTime && (
                      <>
                        <span
                          aria-hidden="true"
                          className="text-[13px] text-[#9CA3AF] dark:text-[#6E7085]"
                        >
                          ·
                        </span>
                        <time
                          className="text-[13px] font-medium text-[#777777] dark:text-[#848699]"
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
                    <p className="mt-1.5 whitespace-pre-wrap break-words text-[14px] leading-[1.5] text-[#262626] dark:text-[#D4D4DF]">
                      {post.text}
                    </p>
                  )}

                  {post.photo && (
                    <div className="mt-2.5">
                      <img
                        alt={`Shared by ${post.authorName}`}
                        className="max-h-[240px] max-w-full rounded-xl border border-black/5 object-cover sm:max-w-[320px] dark:border-white/10"
                        src={post.photo}
                      />
                    </div>
                  )}

                  {activeReactions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {activeReactions.map((emoji) => {
                        const actors = post.reactions[emoji];
                        const hasReacted = actors.includes(actorKey);
                        return (
                          <button
                            aria-label={`${emoji} reaction, ${actors.length}${hasReacted ? ", active" : ""}`}
                            aria-pressed={hasReacted}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${
                              hasReacted
                                ? "border-[#B5467A] bg-[#FDF2F8] text-[#A12661] dark:border-[#6E2F54] dark:bg-[#2A1526] dark:text-[#F472B6]"
                                : "border-[#E5E7EB] bg-[#F4F4F6] text-[#374151] hover:border-[#F5D0E6] hover:bg-[#FFF7FB] dark:border-[#2D2C3D] dark:bg-[#1B1A26] dark:text-[#D4D4DF] dark:hover:border-[#6E2F54] dark:hover:bg-[#2A1526]"
                            }`}
                            key={emoji}
                            onClick={() => handleToggleReaction(post.id, emoji)}
                            type="button"
                          >
                            <span aria-hidden="true">{emoji}</span>
                            <span>{actors.length}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Comment actions */}
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      aria-expanded={replyingToPostId === post.id}
                      aria-label={`Reply to ${post.authorName}`}
                      className={`flex size-7 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${
                        replyingToPostId === post.id
                          ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                          : "bg-[#F4F4F6] text-[#52525B] hover:bg-[#FCE7F3] hover:text-[#A12661] dark:bg-[#1E1D2B] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                      }`}
                      onClick={() => handleToggleReply(post.id)}
                      title="Reply"
                      type="button"
                    >
                      <CornerUpLeft aria-hidden="true" className="size-3.5" />
                    </button>

                    <div className="relative" data-wall-popover={`reaction-${post.id}`}>
                      <button
                        aria-expanded={reactionPickerPostId === post.id}
                        aria-haspopup="menu"
                        aria-label={`React to ${post.authorName}'s comment`}
                        className={`flex size-7 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${
                          reactionPickerPostId === post.id
                            ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                            : "bg-[#F4F4F6] text-[#52525B] hover:bg-[#FCE7F3] hover:text-[#A12661] dark:bg-[#1E1D2B] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                        }`}
                        onClick={() => {
                          setShowComposerEmoji(false);
                          setMenuPostId(null);
                          setReactionPickerPostId((current) =>
                            current === post.id ? null : post.id,
                          );
                        }}
                        title="Add reaction"
                        type="button"
                      >
                        <SmilePlus aria-hidden="true" className="size-3.5" />
                      </button>

                      {reactionPickerPostId === post.id && (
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
                                className={`flex size-8 cursor-pointer items-center justify-center rounded-full text-[17px] transition hover:scale-110 ${
                                  active
                                    ? "bg-[#FDF2F8] ring-1 ring-[#B5467A] dark:bg-[#2A1526] dark:ring-[#6E2F54]"
                                    : "hover:bg-[#FFF0F7] dark:hover:bg-[#2A1526]"
                                }`}
                                key={emoji}
                                onClick={() => handleToggleReaction(post.id, emoji)}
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
                      <div className="relative" data-wall-popover={`menu-${post.id}`}>
                        <button
                          aria-expanded={menuPostId === post.id}
                          aria-haspopup="menu"
                          aria-label="Comment options"
                          className={`flex size-7 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FF7FC0] ${
                            menuPostId === post.id
                              ? "bg-[#FCE7F3] text-[#A12661] dark:bg-[#2A1526] dark:text-[#F472B6]"
                              : "bg-[#F4F4F6] text-[#52525B] hover:bg-[#FCE7F3] hover:text-[#A12661] dark:bg-[#1E1D2B] dark:text-[#9CA3AF] dark:hover:bg-[#2A1526] dark:hover:text-[#F472B6]"
                          }`}
                          onClick={() => {
                            setShowComposerEmoji(false);
                            setReactionPickerPostId(null);
                            setMenuPostId((current) =>
                              current === post.id ? null : post.id,
                            );
                          }}
                          title="More options"
                          type="button"
                        >
                          <MoreHorizontal aria-hidden="true" className="size-3.5" />
                        </button>

                        {menuPostId === post.id && (
                          <div
                            className="absolute bottom-full left-0 z-20 mb-2 min-w-[152px] rounded-xl border border-[#ECEEF2] bg-white p-1 shadow-[0_12px_30px_rgba(0,0,0,0.14)] dark:border-[#322C42] dark:bg-[#1A1925] dark:shadow-[0_14px_32px_rgba(0,0,0,0.5)]"
                            role="menu"
                          >
                            <button
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#DC2626] transition hover:bg-[#FEF2F2] dark:text-[#F87171] dark:hover:bg-[#2B171D]"
                              onClick={() => handleDeletePost(post.id)}
                              role="menuitem"
                              type="button"
                            >
                              <Trash2 aria-hidden="true" className="size-3.5 shrink-0" />
                              <span>Delete comment</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Inline 1-level reply composer */}
                  {replyingToPostId === post.id && (
                    <form
                      className="mt-3 flex items-center gap-2 rounded-2xl border border-[#F5D0E6] bg-[#FFF7FB] px-3 py-2 focus-within:border-[#FF7FC0] dark:border-[#2C2A3B] dark:bg-[#181722] dark:focus-within:border-[#6E2F54]"
                      onSubmit={(event) => handleSubmitReply(event, post.id)}
                    >
                      <MemberAvatar
                        avatar={actorAvatar}
                        name={actorName}
                        sizeClass="size-6"
                        textClass="text-[10px]"
                      />
                      <input
                        aria-label={`Write a reply to ${post.authorName}`}
                        className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-[#262626] outline-none placeholder:text-[#9CA3AF] dark:text-[#F3F4F6] dark:placeholder:text-[#6E7085]"
                        onChange={(event) => setReplyText(event.target.value)}
                        placeholder={`Reply to ${post.authorName}...`}
                        ref={replyInputRef}
                        type="text"
                        value={replyText}
                      />
                      <button
                        aria-label="Send reply"
                        className={`flex size-7 shrink-0 items-center justify-center rounded-full transition ${
                          replyText.trim()
                            ? "cursor-pointer text-[#A12661] hover:bg-[#FCE7F3] dark:text-[#F472B6] dark:hover:bg-[#2A1526]"
                            : "cursor-not-allowed text-[#9CA3AF] opacity-45 dark:text-[#6B7280]"
                        }`}
                        disabled={!replyText.trim()}
                        title="Send reply"
                        type="submit"
                      >
                        <Send aria-hidden="true" className="size-3.5" />
                      </button>
                      <button
                        aria-label="Cancel reply"
                        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#777777] transition hover:bg-black/5 hover:text-[#18181B] dark:text-[#848699] dark:hover:bg-white/10 dark:hover:text-[#F5F5F7]"
                        onClick={() => {
                          setReplyingToPostId(null);
                          setReplyText("");
                        }}
                        title="Cancel"
                        type="button"
                      >
                        <X aria-hidden="true" className="size-3.5" />
                      </button>
                    </form>
                  )}

                  {/* 1-level nested replies */}
                  {post.replies.length > 0 && (
                    <ul className="mt-3.5 space-y-3 border-l-2 border-[#F5D0E6] pl-4 dark:border-[#2C2A3B]">
                      {post.replies.map((reply) => {
                        const canDeleteReply = canDeleteWallItem(
                          reply,
                          actorKey,
                          isProfileOwner,
                        );
                        const replyTime = formatRelativeTime(reply.createdAt);

                        return (
                          <li className="min-w-0" key={reply.id}>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2">
                                <MemberAvatar
                                  avatar={reply.authorAvatar}
                                  name={reply.authorName}
                                  sizeClass="size-6"
                                  textClass="text-[10px]"
                                />
                                <span className="truncate text-[13px] font-bold text-[#18181B] dark:text-[#F5F5F7]">
                                  {reply.authorName}
                                </span>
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

                              {canDeleteReply && (
                                <button
                                  aria-label={`Delete reply by ${reply.authorName}`}
                                  className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#777777] transition hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:text-[#848699] dark:hover:bg-[#2B171D] dark:hover:text-[#F87171]"
                                  onClick={() => handleDeleteReply(post.id, reply.id)}
                                  title="Delete reply"
                                  type="button"
                                >
                                  <Trash2 aria-hidden="true" className="size-3.5" />
                                </button>
                              )}
                            </div>

                            <p className="mt-1 pl-8 whitespace-pre-wrap break-words text-[13px] leading-[1.5] text-[#262626] dark:text-[#D4D4DF]">
                              {reply.text}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
