import assert from "node:assert/strict";
import { describe, it } from "node:test";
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
} from "./profileWallStore.js";

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

describe("profileWallStore — seeding and adding posts", () => {
  it("exposes the 6 curated reaction emojis", () => {
    assert.deepEqual(WALL_REACTION_EMOJIS, ["🔥", "🎉", "❤️", "😂", "👍", "🤘"]);
  });

  it("seeds initial posts when a profile has never been written to storage and isolates profiles", () => {
    const storage = createMemoryStorage();
    const seedPosts = [
      {
        id: "seed-1",
        authorKey: "friend-michael",
        authorName: "Michael Busch",
        authorAvatar: "/avatars/michael.png",
        text: "Had a blast at the evening walk!",
        createdAt: "2026-04-01T12:00:00.000Z",
        reactions: { "🔥": 2, "🎉": ["friend-jane"] },
        replies: [],
      },
    ];

    const janePosts = getWallPosts("jane", seedPosts, storage);
    assert.equal(janePosts.length, 1);
    assert.equal(janePosts[0].id, "seed-1");
    assert.equal(janePosts[0].authorName, "Michael Busch");
    assert.equal(janePosts[0].reactions["🔥"].length, 2);
    assert.deepEqual(janePosts[0].reactions["🎉"], ["friend-jane"]);

    const alexPosts = getWallPosts("alex", [], storage);
    assert.deepEqual(alexPosts, []);
  });

  it("normalizes both canonical reaction maps and legacy reaction arrays with skin-tone modifiers", () => {
    const storage = createMemoryStorage();
    const seedPosts = [
      {
        id: "legacy-1",
        authorKey: "friend-floyd",
        authorName: "Floyd Miles",
        text: "Photo walk!",
        createdAt: "2026-04-01T12:00:00.000Z",
        reactions: [
          { emoji: "🔥", count: 4 },
          { emoji: "🤘🏻", count: 1 },
          { emoji: "🦄", count: 3 },
        ],
        replies: [],
      },
      {
        id: "skin-tone-map",
        authorKey: "friend-michael",
        authorName: "Michael Busch",
        text: "Great coffee!",
        createdAt: "2026-04-02T12:00:00.000Z",
        reactions: { "🤘🏽": ["jane"], "👍🏻": ["floyd", "alex"] },
        replies: [],
      },
    ];

    const posts = getWallPosts("jane", seedPosts, storage);
    assert.equal(posts[0].reactions["🔥"].length, 4);
    assert.equal(posts[0].reactions["🤘"].length, 1);
    assert.equal(posts[0].reactions["🦄"], undefined);
    assert.deepEqual(posts[1].reactions["🤘"], ["jane"]);
    assert.deepEqual(posts[1].reactions["👍"], ["floyd", "alex"]);
  });

  it("adds text, photo-only, and text+photo posts, persists them, and rejects empty posts", () => {
    const storage = createMemoryStorage();

    const emptyAttempt = addWallPost(
      "jane",
      { authorKey: "me", authorName: "Alex", text: "   ", photo: "" },
      { storage },
    );
    assert.equal(emptyAttempt.ok, false);
    assert.deepEqual(emptyAttempt.posts, []);
    assert.equal(storage.getItem("enjoint-profile-wall:jane"), null);

    const afterText = addWallPost(
      "jane",
      {
        authorKey: "me",
        authorName: "Alex",
        text: "  Great meeting you!  ",
        createdAt: "2026-04-10T10:00:00.000Z",
      },
      { storage },
    );
    assert.equal(afterText.ok, true);
    assert.equal(afterText.posts.length, 1);
    assert.equal(afterText.posts[0].text, "Great meeting you!");
    assert.equal(afterText.posts[0].photo, "");

    const afterPhotoOnly = addWallPost(
      "jane",
      {
        authorKey: "me",
        authorName: "Alex",
        text: "",
        photo: "data:image/jpeg;base64,abc123",
        createdAt: "2026-04-10T11:00:00.000Z",
      },
      { storage },
    );
    assert.equal(afterPhotoOnly.ok, true);
    assert.equal(afterPhotoOnly.posts.length, 2);
    assert.equal(afterPhotoOnly.posts[0].photo, "data:image/jpeg;base64,abc123");
    assert.equal(afterPhotoOnly.posts[1].text, "Great meeting you!");

    // Persisted across reloads without re-seeding
    const reloaded = getWallPosts(
      "jane",
      [{ id: "seed-ignored", authorKey: "x", authorName: "X", text: "Seed" }],
      storage,
    );
    assert.equal(reloaded.length, 2);
    assert.equal(reloaded[0].photo, "data:image/jpeg;base64,abc123");
  });
});

describe("profileWallStore — replies and emoji reactions", () => {
  it("appends 1-level replies (text, photo-only, and text+photo) chronologically to a target post and rejects empty replies", () => {
    const storage = createMemoryStorage();
    const seedPosts = [
      {
        id: "post-1",
        authorKey: "michael",
        authorName: "Michael Busch",
        text: "See you at the art museum!",
        createdAt: "2026-04-08T10:00:00.000Z",
      },
    ];

    const ignored = addWallReply(
      "jane",
      "post-1",
      { authorKey: "alex", authorName: "Alex", text: "   ", photo: "  " },
      { seedPosts, storage },
    );
    assert.equal(ignored.ok, false);
    assert.equal(ignored.posts[0].replies.length, 0);

    const afterFirst = addWallReply(
      "jane",
      "post-1",
      {
        id: "reply-1",
        authorKey: "jane",
        authorName: "Jane Cooper",
        text: "Can't wait!",
        createdAt: "2026-04-08T11:00:00.000Z",
      },
      { seedPosts, storage },
    );
    const afterSecond = addWallReply(
      "jane",
      "post-1",
      {
        id: "reply-2",
        authorKey: "alex",
        authorName: "Alex Morgan",
        text: "Count me in too",
        photo: "data:image/jpeg;base64,reply2photo",
        createdAt: "2026-04-08T12:00:00.000Z",
      },
      { seedPosts, storage },
    );
    const afterPhotoOnly = addWallReply(
      "jane",
      "post-1",
      {
        id: "reply-3",
        authorKey: "floyd",
        authorName: "Floyd Miles",
        text: "",
        photo: "data:image/jpeg;base64,reply3photo",
        createdAt: "2026-04-08T13:00:00.000Z",
      },
      { seedPosts, storage },
    );

    assert.equal(afterFirst.ok, true);
    assert.equal(afterFirst.posts[0].replies.length, 1);
    assert.equal(afterFirst.posts[0].replies[0].photo, "");
    assert.equal(afterSecond.ok, true);
    assert.equal(afterSecond.posts[0].replies.length, 2);
    assert.equal(afterPhotoOnly.ok, true);
    assert.equal(afterPhotoOnly.posts[0].replies.length, 3);
    assert.equal(afterPhotoOnly.posts[0].replies[0].id, "reply-1");
    assert.equal(afterPhotoOnly.posts[0].replies[1].id, "reply-2");
    assert.equal(afterPhotoOnly.posts[0].replies[1].text, "Count me in too");
    assert.equal(
      afterPhotoOnly.posts[0].replies[1].photo,
      "data:image/jpeg;base64,reply2photo",
    );
    assert.equal(afterPhotoOnly.posts[0].replies[2].id, "reply-3");
    assert.equal(afterPhotoOnly.posts[0].replies[2].text, "");
    assert.equal(
      afterPhotoOnly.posts[0].replies[2].photo,
      "data:image/jpeg;base64,reply3photo",
    );
  });

  it("toggles curated emoji reactions per actorKey and ignores unsupported emojis", () => {
    const storage = createMemoryStorage();
    const seedPosts = [
      {
        id: "post-1",
        authorKey: "michael",
        authorName: "Michael Busch",
        text: "Awesome night!",
        createdAt: "2026-04-08T10:00:00.000Z",
      },
    ];

    const added = toggleWallReaction("jane", "post-1", "🔥", "alex", {
      seedPosts,
      storage,
    });
    assert.equal(added.ok, true);
    assert.deepEqual(added.posts[0].reactions["🔥"], ["alex"]);

    const secondActor = toggleWallReaction("jane", "post-1", "🔥", "jane", {
      seedPosts,
      storage,
    });
    assert.deepEqual(secondActor.posts[0].reactions["🔥"], ["alex", "jane"]);

    const toggledOff = toggleWallReaction("jane", "post-1", "🔥", "alex", {
      seedPosts,
      storage,
    });
    assert.deepEqual(toggledOff.posts[0].reactions["🔥"], ["jane"]);

    const allRemoved = toggleWallReaction("jane", "post-1", "🔥", "jane", {
      seedPosts,
      storage,
    });
    assert.equal(allRemoved.posts[0].reactions["🔥"], undefined);

    const unknownIgnored = toggleWallReaction("jane", "post-1", "🦄", "alex", {
      seedPosts,
      storage,
    });
    assert.equal(unknownIgnored.ok, false);
    assert.deepEqual(unknownIgnored.posts[0].reactions, {});
  });

  it("supports TikTok/Instagram-style replies to everybody's replies (preserving replyTo metadata in a flat thread) and reactions on replies", () => {
    const storage = createMemoryStorage();
    const seedPosts = [
      {
        id: "post-1",
        authorKey: "michael",
        authorName: "Michael Busch",
        text: "Who is joining the evening walk?",
        createdAt: "2026-04-08T10:00:00.000Z",
        replies: [
          {
            id: "reply-1",
            authorKey: "floyd",
            authorName: "Floyd Miles",
            authorAvatar: "/avatars/floyd.png",
            text: "I will be there at 6!",
            createdAt: "2026-04-08T10:15:00.000Z",
          },
        ],
      },
    ];

    // Jane replies directly to Floyd's reply
    const afterNestedReply = addWallReply(
      "jane",
      "post-1",
      {
        id: "reply-2",
        authorKey: "jane",
        authorName: "Jane Cooper",
        text: "Awesome, let's walk together!",
        replyToId: "reply-1",
        createdAt: "2026-04-08T10:20:00.000Z",
      },
      { seedPosts, storage },
    );

    assert.equal(afterNestedReply.ok, true);
    assert.equal(afterNestedReply.posts[0].replies.length, 2);
    const secondReply = afterNestedReply.posts[0].replies[1];
    assert.equal(secondReply.replyToId, "reply-1");
    assert.equal(secondReply.replyToAuthorKey, "floyd");
    assert.equal(secondReply.replyToAuthorName, "Floyd Miles");
    assert.equal(secondReply.replyToAuthorAvatar, "/avatars/floyd.png");

    // Alex replies to Jane's reply in the same flat thread
    const afterChainReply = addWallReply(
      "jane",
      "post-1",
      {
        id: "reply-3",
        authorKey: "alex",
        authorName: "Alex Morgan",
        text: "Save a spot for me too!",
        replyToId: "reply-2",
        createdAt: "2026-04-08T10:25:00.000Z",
      },
      { seedPosts, storage },
    );

    assert.equal(afterChainReply.ok, true);
    assert.equal(afterChainReply.posts[0].replies.length, 3);
    assert.equal(afterChainReply.posts[0].replies[2].replyToId, "reply-2");
    assert.equal(
      afterChainReply.posts[0].replies[2].replyToAuthorName,
      "Jane Cooper",
    );

    // Toggle emoji reactions on an individual reply
    const reacted = toggleWallReplyReaction(
      "jane",
      "post-1",
      "reply-2",
      "❤️",
      "floyd",
      { seedPosts, storage },
    );
    assert.equal(reacted.ok, true);
    assert.deepEqual(reacted.posts[0].replies[1].reactions["❤️"], ["floyd"]);
    assert.deepEqual(reacted.posts[0].replies[0].reactions, {});

    // Persisted across reloads
    const reloaded = getWallPosts("jane", [], storage);
    assert.equal(reloaded[0].replies[1].replyToAuthorName, "Floyd Miles");
    assert.deepEqual(reloaded[0].replies[1].reactions["❤️"], ["floyd"]);

    // Toggling same reaction removes it
    const unReacted = toggleWallReplyReaction(
      "jane",
      "post-1",
      "reply-2",
      "❤️",
      "floyd",
      { seedPosts, storage },
    );
    assert.equal(unReacted.posts[0].replies[1].reactions["❤️"], undefined);
  });
});

describe("profileWallStore — deletion permissions, timestamps, and resilience", () => {
  it("enforces delete permissions for posts: author OR profile owner only, and persists empty wall without re-seeding", () => {
    const storage = createMemoryStorage();
    const seedPosts = [
      {
        id: "post-1",
        authorKey: "michael",
        authorName: "Michael Busch",
        text: "Hello from Poznan!",
        createdAt: "2026-04-08T10:00:00.000Z",
      },
      {
        id: "post-2",
        authorKey: "alex",
        authorName: "Alex Morgan",
        text: "See you soon!",
        createdAt: "2026-04-09T10:00:00.000Z",
      },
    ];

    assert.equal(canDeleteWallItem(seedPosts[0], "stranger", false), false);
    assert.equal(canDeleteWallItem(seedPosts[0], "", false), false);
    assert.equal(canDeleteWallItem(seedPosts[0], "michael", false), true);
    assert.equal(canDeleteWallItem(seedPosts[0], "jane", true), true);

    // Unauthorized visitor cannot delete someone else's post
    const blocked = deleteWallPost("jane", "post-1", {
      actorKey: "alex",
      isProfileOwner: false,
      seedPosts,
      storage,
    });
    assert.equal(blocked.ok, false);
    assert.equal(blocked.posts.length, 2);

    // Author can delete their own post on someone else's Profile Wall
    const afterAuthorDelete = deleteWallPost("jane", "post-2", {
      actorKey: "alex",
      isProfileOwner: false,
      seedPosts,
      storage,
    });
    assert.equal(afterAuthorDelete.ok, true);
    assert.equal(afterAuthorDelete.posts.length, 1);
    assert.equal(afterAuthorDelete.posts[0].id, "post-1");

    // Profile owner can delete another member's post on their own Profile Wall
    const afterOwnerDelete = deleteWallPost("jane", "post-1", {
      actorKey: "jane",
      isProfileOwner: true,
      seedPosts,
      storage,
    });
    assert.equal(afterOwnerDelete.ok, true);
    assert.deepEqual(afterOwnerDelete.posts, []);

    // Reloading after deleting all seeded posts stays empty (does NOT re-seed)
    assert.deepEqual(getWallPosts("jane", seedPosts, storage), []);
  });

  it("enforces delete permissions for 1-level replies: author OR profile owner only", () => {
    const storage = createMemoryStorage();
    const seedPosts = [
      {
        id: "post-1",
        authorKey: "michael",
        authorName: "Michael Busch",
        text: "Anyone up for coffee?",
        createdAt: "2026-04-08T10:00:00.000Z",
        replies: [
          {
            id: "reply-1",
            authorKey: "alex",
            authorName: "Alex Morgan",
            text: "Yes! 3pm works.",
            createdAt: "2026-04-08T11:00:00.000Z",
          },
          {
            id: "reply-2",
            authorKey: "ronald",
            authorName: "Ronald Richards",
            text: "Same here!",
            createdAt: "2026-04-08T12:00:00.000Z",
          },
        ],
      },
    ];

    // Unauthorized user cannot delete Ronald's reply
    const blocked = deleteWallReply("jane", "post-1", "reply-2", {
      actorKey: "alex",
      isProfileOwner: false,
      seedPosts,
      storage,
    });
    assert.equal(blocked.ok, false);
    assert.equal(blocked.posts[0].replies.length, 2);

    // Reply author can delete their own reply
    const afterAuthorDelete = deleteWallReply("jane", "post-1", "reply-1", {
      actorKey: "alex",
      isProfileOwner: false,
      seedPosts,
      storage,
    });
    assert.equal(afterAuthorDelete.ok, true);
    assert.equal(afterAuthorDelete.posts[0].replies.length, 1);
    assert.equal(afterAuthorDelete.posts[0].replies[0].id, "reply-2");

    // Profile owner can delete any reply on their own wall
    const afterOwnerDelete = deleteWallReply("jane", "post-1", "reply-2", {
      actorKey: "jane",
      isProfileOwner: true,
      seedPosts,
      storage,
    });
    assert.equal(afterOwnerDelete.ok, true);
    assert.deepEqual(afterOwnerDelete.posts[0].replies, []);
  });

  it("counts total wall comments (posts + replies) and formats relative timestamps", () => {
    assert.equal(
      countWallComments([
        { id: "p1", replies: [{ id: "r1" }, { id: "r2" }] },
        { id: "p2", replies: [] },
      ]),
      4,
    );
    assert.equal(countWallComments([]), 0);

    const now = Date.parse("2026-04-15T12:00:00.000Z");
    assert.equal(formatRelativeTime("2026-04-15T11:59:40.000Z", now), "Just now");
    assert.equal(formatRelativeTime("2026-04-15T12:05:00.000Z", now), "Just now");
    assert.equal(formatRelativeTime("2026-04-15T11:59:00.000Z", now), "1 minute ago");
    assert.equal(formatRelativeTime("2026-04-15T11:45:00.000Z", now), "15 minutes ago");
    assert.equal(formatRelativeTime("2026-04-15T11:00:00.000Z", now), "1 hour ago");
    assert.equal(formatRelativeTime("2026-04-15T10:00:00.000Z", now), "2 hours ago");
    assert.equal(formatRelativeTime("2026-04-14T12:00:00.000Z", now), "1 day ago");
    assert.equal(formatRelativeTime("2026-04-09T12:00:00.000Z", now), "6 days ago");
    assert.equal(formatRelativeTime("2026-04-01T12:00:00.000Z", now), "2 weeks ago");
    assert.equal(formatRelativeTime("2026-02-10T12:00:00.000Z", now), "2 months ago");
    assert.equal(formatRelativeTime("2025-01-01T12:00:00.000Z", now), "1 year ago");
    assert.equal(formatRelativeTime("invalid-date", now), "");
  });

  it("handles corrupted JSON, throwing storage, and safe non-browser subscriptions", () => {
    const corrupted = createMemoryStorage({
      "enjoint-profile-wall:jane": "{bad json",
    });
    const seed = [{ id: "s1", authorKey: "m", authorName: "M", text: "Hi" }];
    assert.equal(getWallPosts("jane", seed, corrupted).length, 1);

    const quotaError = Object.assign(new Error("QuotaExceededError"), {
      name: "QuotaExceededError",
    });
    const throwingStorage = {
      getItem() {
        throw new Error("Blocked");
      },
      setItem() {
        throw quotaError;
      },
    };
    const next = addWallPost(
      "jane",
      { authorKey: "me", authorName: "Alex", text: "Reports storage quota error" },
      { storage: throwingStorage },
    );
    assert.equal(next.ok, false);
    assert.match(next.error, /storage is full/i);
    assert.equal(next.posts.length, 1);

    const unsubscribe = subscribeToProfileWall(() => {});
    assert.equal(typeof unsubscribe, "function");
    assert.doesNotThrow(() => unsubscribe());
  });
});
