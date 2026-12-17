import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_BANNER_URL,
  DEFAULT_CANVAS_COLOR,
} from "./profilePresets.js";
import {
  getDefaultProfileCustomization,
  getInstagramUrl,
  getProfileCustomization,
  getProfileCustomizationWithDefaults,
  getProfileHandle,
  getProfileUserKey,
  hasAppearanceChanges,
  hasBackendProfileChanges,
  normalizeHexColor,
  normalizeInstagramHandle,
  resetProfileCustomization,
  saveProfileCustomization,
  subscribeToProfileCustomization,
} from "./profileStore.js";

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

describe("getProfileUserKey", () => {
  it("prefers friendId, then id, then username, and falls back to 'me'", () => {
    assert.equal(
      getProfileUserKey({ friendId: "F-42", id: 7, username: "alex" }),
      "F-42",
    );
    assert.equal(getProfileUserKey({ id: 7, username: "alex" }), "7");
    assert.equal(getProfileUserKey({ username: "  alex  " }), "alex");
    assert.equal(getProfileUserKey("  custom-key "), "custom-key");
    assert.equal(getProfileUserKey({}), "me");
    assert.equal(getProfileUserKey(null), "me");
    assert.equal(getProfileUserKey(""), "me");
  });
});

describe("profileStore persistence and defaults", () => {
  it("returns default Profile Banner and Profile Canvas Color when nothing is stored", () => {
    const storage = createMemoryStorage();
    assert.deepEqual(getDefaultProfileCustomization(), {
      banner: DEFAULT_BANNER_URL,
      canvasColor: DEFAULT_CANVAS_COLOR,
    });
    assert.deepEqual(getProfileCustomization({ username: "jane" }, storage), {
      banner: DEFAULT_BANNER_URL,
      canvasColor: DEFAULT_CANVAS_COLOR,
    });
  });

  it("saves and retrieves per-member Profile Banner, Profile Canvas Color, and extensible fields independently", () => {
    const storage = createMemoryStorage();
    const jane = { friendId: "F-100", username: "jane" };
    const alex = { friendId: "F-200", username: "alex" };

    const savedJane = saveProfileCustomization(
      jane,
      {
        banner: "/banners/coffee-in-the-park.png",
        canvasColor: "#f7eef2",
        customAccent: "rose",
      },
      storage,
    );

    assert.deepEqual(savedJane, {
      ok: true,
      error: "",
      customization: {
        banner: "/banners/coffee-in-the-park.png",
        canvasColor: "#F7EEF2",
        customAccent: "rose",
      },
    });

    assert.deepEqual(getProfileCustomization(jane, storage), {
      banner: "/banners/coffee-in-the-park.png",
      canvasColor: "#F7EEF2",
      customAccent: "rose",
    });

    assert.deepEqual(getProfileCustomization(alex, storage), {
      banner: DEFAULT_BANNER_URL,
      canvasColor: DEFAULT_CANVAS_COLOR,
    });
  });

  it("merges partial updates without losing previously saved fields", () => {
    const storage = createMemoryStorage();
    const member = { id: "u-9", username: "sam" };

    saveProfileCustomization(
      member,
      { banner: "/banners/coffee-in-the-park.png" },
      storage,
    );
    const updated = saveProfileCustomization(
      member,
      { canvasColor: "#1b2c3d" },
      storage,
    );

    assert.deepEqual(updated, {
      ok: true,
      error: "",
      customization: {
        banner: "/banners/coffee-in-the-park.png",
        canvasColor: "#1B2C3D",
      },
    });
  });

  it("resets a member's stored customization back to defaults", () => {
    const storage = createMemoryStorage();
    const member = { username: "jane" };

    saveProfileCustomization(
      member,
      { banner: "/banners/coffee-in-the-park.png", canvasColor: "#223344" },
      storage,
    );

    const reset = resetProfileCustomization(member, storage);
    assert.deepEqual(reset, {
      banner: DEFAULT_BANNER_URL,
      canvasColor: DEFAULT_CANVAS_COLOR,
    });
    assert.deepEqual(getProfileCustomization(member, storage), {
      banner: DEFAULT_BANNER_URL,
      canvasColor: DEFAULT_CANVAS_COLOR,
    });
  });

  it("recovers gracefully from corrupted JSON, invalid colors, or throwing storage", () => {
    const corruptedStorage = createMemoryStorage({
      "enjoint-profile-customization:jane": "{not valid json",
    });
    assert.deepEqual(
      getProfileCustomization({ username: "jane" }, corruptedStorage),
      {
        banner: DEFAULT_BANNER_URL,
        canvasColor: DEFAULT_CANVAS_COLOR,
      },
    );

    const quotaError = Object.assign(new Error("QuotaExceededError"), {
      name: "QuotaExceededError",
    });
    const throwingStorage = {
      getItem() {
        throw new Error("Storage unavailable");
      },
      setItem() {
        throw quotaError;
      },
      removeItem() {
        throw new Error("Storage unavailable");
      },
    };

    assert.deepEqual(
      getProfileCustomization({ username: "jane" }, throwingStorage),
      {
        banner: DEFAULT_BANNER_URL,
        canvasColor: DEFAULT_CANVAS_COLOR,
      },
    );
    const failedSave = saveProfileCustomization(
      { username: "jane" },
      { canvasColor: "not-a-color", banner: "  " },
      throwingStorage,
    );
    assert.equal(failedSave.ok, false);
    assert.match(failedSave.error, /storage is full/i);
    assert.deepEqual(failedSave.customization, {
      banner: DEFAULT_BANNER_URL,
      canvasColor: DEFAULT_CANVAS_COLOR,
    });
    assert.deepEqual(
      resetProfileCustomization({ username: "jane" }, throwingStorage),
      {
        banner: DEFAULT_BANNER_URL,
        canvasColor: DEFAULT_CANVAS_COLOR,
      },
    );
  });

  it("respects member-specific banner and canvasColor defaults when no override is stored, while honoring saved overrides", () => {
    const storage = createMemoryStorage();
    const floyd = { friendId: "FM64R8T2V5W9", username: "Floyd Miles" };
    const floydDefaults = {
      banner: "/banners/coffee-in-the-park.png",
      canvasColor: "#243b4a",
    };

    assert.deepEqual(
      getProfileCustomizationWithDefaults(floyd, floydDefaults, storage),
      {
        banner: "/banners/coffee-in-the-park.png",
        canvasColor: "#243B4A",
      },
    );

    saveProfileCustomization(floyd, { canvasColor: "#112233" }, storage);
    assert.deepEqual(
      getProfileCustomizationWithDefaults(floyd, floydDefaults, storage),
      {
        banner: DEFAULT_BANNER_URL,
        canvasColor: "#112233",
      },
    );
  });

  it("detects appearance-only vs backend profile edits accurately", () => {
    const savedProfile = {
      username: "Alex",
      age: "",
      gender: "Other",
      description: "",
      interests: ["music", "run", "art", "traveling"],
      instagram: "",
      instagramConnected: false,
      photo: "",
    };
    const savedAppearance = {
      banner: DEFAULT_BANNER_URL,
      canvasColor: DEFAULT_CANVAS_COLOR,
    };

    assert.equal(
      hasAppearanceChanges(
        { banner: "/banners/coffee-in-the-park.png", canvasColor: DEFAULT_CANVAS_COLOR },
        savedAppearance,
      ),
      true,
    );
    assert.equal(
      hasAppearanceChanges(
        { banner: DEFAULT_BANNER_URL, canvasColor: DEFAULT_CANVAS_COLOR.toLowerCase() },
        savedAppearance,
      ),
      false,
    );
    assert.equal(hasBackendProfileChanges(savedProfile, savedProfile, ""), false);
    assert.equal(
      hasBackendProfileChanges(
        { ...savedProfile, description: "New bio" },
        savedProfile,
        "",
      ),
      true,
    );
    assert.equal(
      hasBackendProfileChanges(savedProfile, savedProfile, "data:image/png;base64,abc"),
      true,
    );
  });

  it("supports safe subscription outside browser environments", () => {
    const unsubscribe = subscribeToProfileCustomization(() => {});
    assert.equal(typeof unsubscribe, "function");
    assert.doesNotThrow(() => unsubscribe());
  });
});

describe("profile formatting helpers", () => {
  it("normalizes 3-digit and 6-digit hex colors and falls back on invalid input", () => {
    assert.equal(normalizeHexColor("#abc"), "#AABBCC");
    assert.equal(normalizeHexColor("  #5e3824 "), "#5E3824");
    assert.equal(normalizeHexColor("rgb(0,0,0)", "#112233"), "#112233");
    assert.equal(normalizeHexColor(null), DEFAULT_CANVAS_COLOR);
  });

  it("normalizes Instagram handles and builds external URLs", () => {
    assert.equal(normalizeInstagramHandle("@jane.cooper"), "jane.cooper");
    assert.equal(
      normalizeInstagramHandle("https://www.instagram.com/jane.cooper/"),
      "jane.cooper",
    );
    assert.equal(
      normalizeInstagramHandle("instagram.com/@jane_cooper?hl=en"),
      "jane_cooper",
    );
    assert.equal(normalizeInstagramHandle("   "), "");
    assert.equal(normalizeInstagramHandle(null), "");

    assert.equal(
      getInstagramUrl("@jane.cooper"),
      "https://instagram.com/jane.cooper",
    );
    assert.equal(getInstagramUrl(""), "");
  });

  it("derives the @username handle slug from the member's Username", () => {
    assert.equal(getProfileHandle("Jane Cooper"), "janecooper");
    assert.equal(getProfileHandle("alexmorgan"), "alexmorgan");
    assert.equal(getProfileHandle("@Alex_M"), "alex_m");
    assert.equal(getProfileHandle(""), "member");
  });
});
