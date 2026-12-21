import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  INTERESTS,
  getInterestById,
  getInterestLabel,
  normalizeInterests,
} from "./interests.js";

describe("INTERESTS catalog", () => {
  it("defines all 26 canonical interests with unique ids, labels, and SVG icon descriptors", () => {
    const expectedEntries = [
      ["photography", "Photography"],
      ["shopping", "Shopping"],
      ["karaoke", "Karaoke"],
      ["cooking", "Cooking"],
      ["yoga", "Yoga"],
      ["tennis", "Tennis"],
      ["run", "Run"],
      ["art", "Art"],
      ["drink", "Drink"],
      ["videogames", "Video games"],
      ["extreme", "Extreme"],
      ["music", "Music"],
      ["swimming", "Swimming"],
      ["traveling", "Traveling"],
      ["dancing", "Dancing"],
      ["hiking", "Hiking"],
      ["reading", "Reading"],
      ["movies", "Movies"],
      ["coffee", "Coffee"],
      ["cycling", "Cycling"],
      ["boardgames", "Board games"],
      ["fitness", "Fitness"],
      ["pets", "Pets"],
      ["fashion", "Fashion"],
      ["theater", "Theater"],
      ["nature", "Nature"],
    ];

    assert.equal(INTERESTS.length, 26);
    assert.deepEqual(
      INTERESTS.map(({ id, label }) => [id, label]),
      expectedEntries,
    );

    const uniqueIds = new Set(INTERESTS.map(({ id }) => id));
    assert.equal(uniqueIds.size, 26);

    for (const interest of INTERESTS) {
      assert.equal(typeof interest.icon?.viewBox, "string");
      assert.ok(interest.icon.viewBox.length > 0, `${interest.id} has viewBox`);
      assert.ok(
        Array.isArray(interest.icon?.elements) &&
          interest.icon.elements.length > 0,
        `${interest.id} has SVG icon elements`,
      );
    }
  });
});

describe("normalizeInterests", () => {
  it("maps labels, mixed casing, spaces, underscores, and hyphens to deduplicated canonical ids", () => {
    assert.deepEqual(
      normalizeInterests([
        "  Photography ",
        "Video games",
        "video_games",
        "video-games",
        "MUSIC",
        "photography",
      ]),
      ["photography", "videogames", "music"],
    );
  });

  it("preserves trimmed unknown values and ignores blank or non-string entries", () => {
    assert.deepEqual(
      normalizeInterests(["Run", "  ", null, undefined, 42, " Chess ", "Chess"]),
      ["run", "Chess"],
    );
  });

  it("returns an empty array for non-array input", () => {
    assert.deepEqual(normalizeInterests(null), []);
    assert.deepEqual(normalizeInterests(undefined), []);
    assert.deepEqual(normalizeInterests("music"), []);
  });
});

describe("getInterestById", () => {
  it("finds a catalog entry by canonical id or formatted label variant", () => {
    const videoGames = getInterestById("videogames");
    assert.equal(videoGames?.id, "videogames");
    assert.equal(videoGames?.label, "Video games");
    assert.equal(getInterestById("Video games"), videoGames);
    assert.equal(getInterestById("  VIDEO-GAMES "), videoGames);
  });

  it("returns null for unknown, empty, or non-string values", () => {
    assert.equal(getInterestById("skydiving"), null);
    assert.equal(getInterestById("   "), null);
    assert.equal(getInterestById(null), null);
    assert.equal(getInterestById(undefined), null);
  });
});

describe("getInterestLabel", () => {
  it("returns the canonical label for known interests and trimmed fallback otherwise", () => {
    assert.equal(getInterestLabel("videogames"), "Video games");
    assert.equal(getInterestLabel("PHOTOGRAPHY"), "Photography");
    assert.equal(getInterestLabel("  Chess  "), "Chess");
    assert.equal(getInterestLabel(""), "");
    assert.equal(getInterestLabel(null), "");
  });
});
