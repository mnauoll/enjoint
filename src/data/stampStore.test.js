import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_STAMP_DESIGN,
  getDemoSeedStampsForMember,
  getPersonalStamp,
  getReceivedStamps,
  giveStamp,
  hasGivenStamp,
  normalizeStampDesign,
  savePersonalStamp,
  subscribeToStamps,
} from "./stampStore.js";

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

describe("stampStore personal signature Stamp", () => {
  it("returns null before a member creates a personal Stamp and persists a single unnamed Stamp on save", () => {
    const storage = createMemoryStorage();
    assert.equal(getPersonalStamp("alex", storage), null);

    const saved = savePersonalStamp(
      "alex",
      {
        iconId: "icon-park-outline-peach",
        bgColor: "#ffe4e6",
        iconColor: "#e11d48",
        borderColor: "#fb7185",
        title: "Should be ignored",
        name: "Should also be ignored",
      },
      storage,
    );

    assert.equal(saved.iconId, "icon-park-outline-peach");
    assert.equal(saved.bgColor, "#FFE4E6");
    assert.equal(saved.iconColor, "#E11D48");
    assert.equal(saved.borderColor, "#FB7185");
    assert.equal("title" in saved, false);
    assert.equal("name" in saved, false);
    assert.equal(typeof saved.updatedAt, "string");

    assert.deepEqual(getPersonalStamp("alex", storage), saved);
    assert.equal(getPersonalStamp("jane", storage), null);
  });

  it("overwrites the member's single personal Stamp on edit", () => {
    const storage = createMemoryStorage();
    savePersonalStamp(
      "alex",
      {
        iconId: "icon-park-outline-peach",
        bgColor: "#FFF0D9",
        iconColor: "#FF813E",
        borderColor: "#FF813E",
      },
      storage,
    );

    const edited = savePersonalStamp(
      "alex",
      {
        iconId: "icon-park-outline-diamond",
        bgColor: "#EEF2FF",
        iconColor: "#4F46E5",
        borderColor: "#6366F1",
      },
      storage,
    );

    assert.deepEqual(getPersonalStamp("alex", storage), edited);
    assert.equal(getPersonalStamp("alex", storage).iconId, "icon-park-outline-diamond");
  });

  it("normalizes invalid icons and colors to defaults", () => {
    assert.deepEqual(
      normalizeStampDesign({
        iconId: "unknown-icon",
        bgColor: "bad",
        iconColor: "#abc",
        borderColor: null,
      }),
      {
        iconId: DEFAULT_STAMP_DESIGN.iconId,
        bgColor: DEFAULT_STAMP_DESIGN.bgColor,
        iconColor: "#AABBCC",
        borderColor: DEFAULT_STAMP_DESIGN.borderColor,
      },
    );
  });
});

describe("stampStore received Stamps and dynamic re-rendering", () => {
  it("dynamically reflects a giver's updated personal Stamp everywhere they gave it", () => {
    const storage = createMemoryStorage();

    savePersonalStamp(
      "alex",
      {
        iconId: "icon-park-outline-coconut-tree",
        bgColor: "#FFF0D9",
        iconColor: "#FF813E",
        borderColor: "#FF813E",
      },
      storage,
    );

    const giveToJane = giveStamp(
      {
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        recipientKey: "jane",
      },
      storage,
    );
    assert.equal(giveToJane.ok, true);

    const seedForFloyd = [
      {
        id: "seed-alex-floyd",
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        giverHandle: "alexmorgan",
        givenAt: "2026-10-01T10:00:00.000Z",
        fallbackDesign: {
          iconId: "coffee",
          bgColor: "#FDEAE9",
          iconColor: "#B93842",
          borderColor: "#B93842",
        },
      },
    ];

    // Before edit: both Jane and Floyd see Alex's coconut-tree stamp.
    assert.equal(
      getReceivedStamps("jane", [], storage)[0].design.iconId,
      "icon-park-outline-coconut-tree",
    );
    assert.equal(
      getReceivedStamps("floyd", seedForFloyd, storage)[0].design.iconId,
      "icon-park-outline-coconut-tree",
    );

    // Alex edits their personal Stamp -> BOTH Jane's and Floyd's received Stamps update!
    savePersonalStamp(
      "alex",
      {
        iconId: "icon-park-outline-cat",
        bgColor: "#E0F2FE",
        iconColor: "#0284C7",
        borderColor: "#0369A1",
      },
      storage,
    );

    const janeStamp = getReceivedStamps("jane", [], storage)[0];
    const floydStamp = getReceivedStamps("floyd", seedForFloyd, storage)[0];

    assert.deepEqual(janeStamp.design, {
      iconId: "icon-park-outline-cat",
      bgColor: "#E0F2FE",
      iconColor: "#0284C7",
      borderColor: "#0369A1",
    });
    assert.deepEqual(floydStamp.design, janeStamp.design);
  });

  it("enforces at-most-once Stamp per giver->recipient pair and blocks self-stamping", () => {
    const storage = createMemoryStorage();
    const seedStamps = [
      {
        id: "seed-1",
        giverKey: "floyd",
        giverUsername: "Floyd Miles",
        giverHandle: "floydmiles",
        givenAt: "2026-10-05T12:00:00.000Z",
        fallbackDesign: DEFAULT_STAMP_DESIGN,
      },
    ];

    assert.equal(hasGivenStamp("floyd", "jane", seedStamps, storage), true);
    assert.equal(hasGivenStamp("alex", "jane", seedStamps, storage), false);

    const selfResult = giveStamp(
      { giverKey: "alex", giverUsername: "Alex", recipientKey: "alex" },
      storage,
    );
    assert.equal(selfResult.ok, false);
    assert.equal(selfResult.reason, "self");

    const dupSeedResult = giveStamp(
      {
        giverKey: "floyd",
        giverUsername: "Floyd Miles",
        recipientKey: "jane",
        seedStamps,
      },
      storage,
    );
    assert.equal(dupSeedResult.ok, false);
    assert.equal(dupSeedResult.reason, "already-given");

    const firstGive = giveStamp(
      {
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        recipientKey: "jane",
        seedStamps,
      },
      storage,
    );
    assert.equal(firstGive.ok, true);
    assert.equal(hasGivenStamp("alex", "jane", seedStamps, storage), true);

    const secondGive = giveStamp(
      {
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        recipientKey: "jane",
        seedStamps,
      },
      storage,
    );
    assert.equal(secondGive.ok, false);
    assert.equal(secondGive.reason, "already-given");

    const allReceived = getReceivedStamps("jane", seedStamps, storage);
    assert.equal(allReceived.length, 2);
    // Newest first: Alex's freshly given stamp appears before Floyd's older seed stamp
    assert.equal(allReceived[0].giverKey, "alex");
    assert.equal(allReceived[1].giverKey, "floyd");
  });

  it("normalizes flat mockProfiles seed stamps using iconSlug, giverFriendId, and createdAt", () => {
    const storage = createMemoryStorage();
    const mockSeed = [
      {
        id: "jane-stamp-1",
        giverId: "EG41K92M3N7P1",
        giverFriendId: "EG41K92M3N7P1",
        giverUsername: "ennagraffles",
        giverHandle: "ennagraffles",
        iconSlug: "coffee",
        bgColor: "#FDEAE9",
        iconColor: "#B93842",
        borderColor: "#B93842",
        createdAt: "2026-10-25T19:00:00.000Z",
      },
    ];

    const resolved = getReceivedStamps("JC82M24N7P9Q2", mockSeed, storage);
    assert.equal(resolved.length, 1);
    assert.equal(resolved[0].giverKey, "EG41K92M3N7P1");
    assert.equal(resolved[0].givenAt, "2026-10-25T19:00:00.000Z");
    assert.deepEqual(resolved[0].design, {
      iconId: "coffee",
      bgColor: "#FDEAE9",
      iconColor: "#B93842",
      borderColor: "#B93842",
    });
  });

  it("excludes self from demo seed stamps and survives corrupted/throwing storage", () => {
    const demoForJane = getDemoSeedStampsForMember({ id: "JC82M24N7P9Q2", username: "Jane Cooper" });
    assert.ok(demoForJane.length >= 6);
    assert.equal(
      demoForJane.some((stamp) => stamp.giverKey === "JC82M24N7P9Q2"),
      false,
    );

    const corrupted = createMemoryStorage({
      "enjoint-personal-stamp:alex": "{broken",
      "enjoint-received-stamps:jane": "not-json",
    });
    assert.equal(getPersonalStamp("alex", corrupted), null);
    assert.deepEqual(getReceivedStamps("jane", [], corrupted), []);

    const unsubscribe = subscribeToStamps(() => {});
    assert.equal(typeof unsubscribe, "function");
    assert.doesNotThrow(() => unsubscribe());
  });
});
