import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEMO_FRIENDS } from "./demoFriends.js";
import {
  DEFAULT_BANNER_URL,
  DEFAULT_CANVAS_COLOR,
} from "./profilePresets.js";
import { getProfileUserKey } from "./profileStore.js";
import { formatRelativeTime, getWallPosts } from "./profileWallStore.js";
import {
  MOCK_PROFILES,
  resolveMemberProfile,
} from "./mockProfiles.js";

describe("MOCK_PROFILES pre-seeded demo data", () => {
  it("seeds Jane Cooper matching the Figma profile design, plus all DEMO_FRIENDS and stamp givers", () => {
    const jane = resolveMemberProfile({ id: "JC82M24N7P9Q2" }, null);

    assert.equal(jane.username, "Jane Cooper");
    assert.equal(jane.friendId, "JC82M24N7P9Q2");
    assert.equal(jane.photo, "/demo/jane-cooper-avatar.png");
    assert.equal(jane.banner, "/banners/floral-afternoon.png");
    assert.equal(jane.canvasColor, "#5E3824");
    assert.equal(
      jane.bio,
      "Finding little adventures and lovely people around Poznan.",
    );
    assert.equal(jane.instagramHandle, "jane.cooper");
    assert.equal(jane.city, "Poznan, PL");
    assert.equal(jane.showLocation, true);
    assert.equal(jane.isOnline, true);
    assert.deepEqual(jane.interests, [
      "swimming",
      "karaoke",
      "music",
      "traveling",
      "shopping",
      "run",
    ]);

    assert.equal(jane.eventHistory.length, 4);
    assert.deepEqual(
      jane.eventHistory.map((event) => event.title),
      [
        "Evening Walk Center",
        "Coffee & conversations",
        "Visit art museum",
        "Let's play Minecraft",
      ],
    );
    assert.deepEqual(
      jane.eventHistory.map((event) => event.photo),
      [
        "/demo/event-evening-walk.png",
        "/demo/event-coffee-conversations.png",
        "/demo/event-art-museum.png",
        "/demo/event-minecraft.png",
      ],
    );

    assert.ok(jane.wallPosts.length >= 2);
    assert.deepEqual(jane.wallPosts[0].reactions["🔥"].length, 4);
    assert.deepEqual(jane.wallPosts[0].reactions["🎉"].length, 2);
    assert.deepEqual(jane.wallPosts[1].reactions["🤘"].length, 1);
    assert.equal(formatRelativeTime(jane.wallPosts[0].createdAt), "2 hours ago");
    assert.equal(formatRelativeTime(jane.wallPosts[1].createdAt), "6 days ago");

    // Seeded Profile Wall reactions survive profileWallStore normalization intact
    const normalizedJaneWall = getWallPosts(jane.friendId, jane.wallPosts);
    assert.equal(normalizedJaneWall[0].reactions["🔥"].length, 4);
    assert.equal(normalizedJaneWall[0].reactions["🎉"].length, 2);
    assert.equal(normalizedJaneWall[1].reactions["🤘"].length, 1);

    // Event history uses canonical Created / Joined roles and no dead positiveFeedback
    for (const profile of MOCK_PROFILES) {
      for (const event of profile.eventHistory) {
        assert.ok(
          event.role === "Created" || event.role === "Joined",
          `Unexpected event role "${event.role}" on ${profile.username}`,
        );
        assert.equal("positiveFeedback" in event, false);
      }
      for (const stamp of profile.receivedStamps) {
        assert.equal(stamp.giverKey, stamp.giverFriendId);
      }
    }

    assert.ok(jane.receivedStamps.length >= 3);
    assert.deepEqual(
      jane.receivedStamps.slice(0, 3).map((stamp) => stamp.giverUsername),
      ["ennagraffles", "fillipmocap", "michalbojchkin"],
    );

    // Empty mock profiles preserve receivedStamps: []
    for (const emptyStampMember of ["fillipmocap", "michalbojchkin", "Michael Busch"]) {
      const resolved = resolveMemberProfile(emptyStampMember, null);
      assert.deepEqual(resolved.receivedStamps, []);
    }

    for (const friend of DEMO_FRIENDS) {
      const resolved = resolveMemberProfile(friend, null);
      assert.equal(resolved.username, friend.name);
      assert.equal(resolved.friendId, friend.id);
      assert.equal(resolved.isMockProfile, true);
    }

    for (const handle of [
      "@ennagraffles",
      "@fillipmocap",
      "@michalbojchkin",
      "Michael Busch",
    ]) {
      const resolved = resolveMemberProfile(handle, null);
      assert.equal(resolved.isMockProfile, true);
      assert.ok(resolved.bio.length > 0);
    }

    assert.ok(Array.isArray(MOCK_PROFILES));
    assert.ok(MOCK_PROFILES.length >= 7);
  });
});

describe("resolveMemberProfile", () => {
  const currentUser = {
    id: 42,
    friendId: "24Y3V78IK34FH6",
    username: "Alex Morgan",
    photo: "https://example.com/alex.png",
    bio: "Always up for a morning run.",
    city: "Poznan, PL",
    showLocation: true,
    interests: ["run", "music", "traveling", "cooking"],
  };

  it("returns the current member's own profile when memberRef is empty or matches currentUser by friendId, id, or username", () => {
    const fromNull = resolveMemberProfile(null, currentUser);
    assert.equal(fromNull.isOwnProfile, true);
    assert.equal(fromNull.username, "Alex Morgan");
    assert.equal(fromNull.friendId, "24Y3V78IK34FH6");
    assert.equal(fromNull.isOnline, true);

    const byFriendId = resolveMemberProfile(
      { id: "24Y3V78IK34FH6", friendId: "24Y3V78IK34FH6", username: "Alex" },
      currentUser,
    );
    assert.equal(byFriendId.isOwnProfile, true);
    assert.equal(byFriendId.bio, "Always up for a morning run.");

    const byId = resolveMemberProfile({ id: 42 }, currentUser);
    assert.equal(byId.isOwnProfile, true);
    assert.equal(byId.username, "Alex Morgan");

    const byUsername = resolveMemberProfile(
      { username: "  alex morgan  " },
      currentUser,
    );
    assert.equal(byUsername.isOwnProfile, true);
    assert.equal(byUsername.friendId, "24Y3V78IK34FH6");

    const byHandle = resolveMemberProfile("@alexmorgan", currentUser);
    assert.equal(byHandle.isOwnProfile, true);
  });

  it("keeps getProfileUserKey identical between currentUser and resolved own profile when only username is present", () => {
    const usernameOnlyUser = { username: "Alex Morgan" };
    const resolved = resolveMemberProfile(null, usernameOnlyUser);
    assert.equal(resolved.isOwnProfile, true);
    assert.equal(resolved.id, undefined);
    assert.equal(resolved.friendId, undefined);
    assert.equal(
      getProfileUserKey(resolved),
      getProfileUserKey(usernameOnlyUser),
    );
    assert.equal(getProfileUserKey(resolved), "Alex Morgan");
  });

  it("matches pre-seeded mock profiles by friendId, id, username, or @handle without mutating shared data", () => {
    const byFriendId = resolveMemberProfile(
      { friendId: "FM64R8T2V5W9" },
      currentUser,
    );
    assert.equal(byFriendId.isOwnProfile, false);
    assert.equal(byFriendId.isMockProfile, true);
    assert.equal(byFriendId.username, "Floyd Miles");
    assert.equal(byFriendId.isOnline, true);

    const byHandle = resolveMemberProfile("@ronaldrichards", currentUser);
    assert.equal(byHandle.username, "Ronald Richards");
    assert.equal(byHandle.isOnline, false);

    const byUsername = resolveMemberProfile(
      { name: "jane cooper" },
      currentUser,
    );
    assert.equal(byUsername.username, "Jane Cooper");
    assert.equal(byUsername.friendId, "JC82M24N7P9Q2");

    // Mutating returned arrays should not corrupt the catalog.
    byUsername.interests.push("yoga");
    const freshJane = resolveMemberProfile("Jane Cooper", currentUser);
    assert.equal(freshJane.interests.includes("yoga"), false);
  });

  it("returns a graceful fallback profile for live API users preserving live username, friendId, and photo", () => {
    const liveSearchResult = {
      id: "LIVE998877",
      friendId: "LIVE998877",
      name: "Kasia Nowak",
      username: "Kasia Nowak",
      photo: "https://cdn.example.com/kasia.jpg",
    };

    const resolved = resolveMemberProfile(liveSearchResult, currentUser);
    assert.equal(resolved.isOwnProfile, false);
    assert.equal(resolved.isMockProfile, false);
    assert.equal(resolved.username, "Kasia Nowak");
    assert.equal(resolved.friendId, "LIVE998877");
    assert.equal(resolved.photo, "https://cdn.example.com/kasia.jpg");
    assert.equal(resolved.banner, DEFAULT_BANNER_URL);
    assert.equal(resolved.canvasColor, DEFAULT_CANVAS_COLOR);
    assert.equal(resolved.bio, "");
    assert.equal(resolved.instagramHandle, "");
    assert.equal(resolved.city, "");
    assert.equal(resolved.showLocation, false);
    assert.equal(resolved.isOnline, false);
    assert.deepEqual(resolved.interests, []);
    assert.deepEqual(resolved.eventHistory, []);
    assert.deepEqual(resolved.wallPosts, []);
    assert.deepEqual(resolved.receivedStamps, []);
  });

  it("handles participant objects that only carry a live name and no friendId", () => {
    const participant = {
      id: "host",
      name: "Marek Zielinski",
      photo: null,
    };

    const resolved = resolveMemberProfile(participant, currentUser);
    assert.equal(resolved.isOwnProfile, false);
    assert.equal(resolved.isMockProfile, false);
    assert.equal(resolved.username, "Marek Zielinski");
    assert.equal(resolved.photo, null);
    assert.equal(resolved.banner, DEFAULT_BANNER_URL);
    assert.equal(resolved.canvasColor, DEFAULT_CANVAS_COLOR);
  });
});
