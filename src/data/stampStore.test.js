import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MOCK_PROFILES, resolveMemberProfile } from "./mockProfiles.js";
import {
  DEFAULT_STAMP_BORDER_STYLE,
  DEFAULT_STAMP_DESIGN,
  DEFAULT_STAMP_SHAPE,
  attemptGiveStamp,
  getDemoSeedStampsForMember,
  getPersonalStamp,
  getReceivedStamps,
  getStampGiverProfileTarget,
  giveStamp,
  hasGivenStamp,
  normalizeStampBorderStyle,
  normalizeStampDesign,
  normalizeStampShape,
  removeStamp,
  savePersonalStamp,
  savePersonalStampAndGive,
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
    assert.equal(saved.borderStyle, "dashed");
    assert.equal(saved.shape, "scalloped");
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
        borderStyle: "solid",
        shape: "circle",
      },
      storage,
    );

    assert.deepEqual(getPersonalStamp("alex", storage), edited);
    assert.equal(getPersonalStamp("alex", storage).iconId, "icon-park-outline-diamond");
    assert.equal(getPersonalStamp("alex", storage).borderStyle, "solid");
    assert.equal(getPersonalStamp("alex", storage).shape, "circle");
  });

  it("normalizes invalid icons, colors, border styles, and shapes to defaults", () => {
    assert.equal(DEFAULT_STAMP_BORDER_STYLE, "dashed");
    assert.equal(normalizeStampBorderStyle("solid"), "solid");
    assert.equal(normalizeStampBorderStyle(" SOLID "), "solid");
    assert.equal(normalizeStampBorderStyle("dashed"), "dashed");
    assert.equal(normalizeStampBorderStyle("dotted"), "dashed");
    assert.equal(normalizeStampBorderStyle(null, "solid"), "solid");

    assert.equal(DEFAULT_STAMP_SHAPE, "scalloped");
    assert.equal(normalizeStampShape("circle"), "circle");
    assert.equal(normalizeStampShape(" CIRCLE "), "circle");
    assert.equal(normalizeStampShape("scalloped"), "scalloped");
    assert.equal(normalizeStampShape("square"), "scalloped");
    assert.equal(normalizeStampShape(undefined, "circle"), "circle");

    assert.deepEqual(
      normalizeStampDesign({
        iconId: "unknown-icon",
        bgColor: "bad",
        iconColor: "#abc",
        borderColor: null,
        borderStyle: "wavy",
        shape: "hexagon",
      }),
      {
        iconId: DEFAULT_STAMP_DESIGN.iconId,
        bgColor: DEFAULT_STAMP_DESIGN.bgColor,
        iconColor: "#AABBCC",
        borderColor: DEFAULT_STAMP_DESIGN.borderColor,
        borderStyle: DEFAULT_STAMP_DESIGN.borderStyle,
        shape: DEFAULT_STAMP_DESIGN.shape,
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
        borderStyle: "solid",
        shape: "circle",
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
      borderStyle: "solid",
      shape: "circle",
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
      borderStyle: "dashed",
      shape: "scalloped",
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

describe("stampStore giving workflow (Ticket 08)", () => {
  it("requires a personal Stamp before giving, then gives immediately once saved and enforces at-most-once per recipient", () => {
    const storage = createMemoryStorage();

    // Without a personal Stamp yet, attempting to give signals needs-personal-stamp and writes nothing.
    const needsCreate = attemptGiveStamp(
      {
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        recipientKey: "JC82M24N7P9Q2",
      },
      storage,
    );
    assert.deepEqual(needsCreate, { ok: false, reason: "needs-personal-stamp" });
    assert.equal(hasGivenStamp("alex", "JC82M24N7P9Q2", [], storage), false);
    assert.deepEqual(getReceivedStamps("JC82M24N7P9Q2", [], storage), []);

    // Once Alex has a personal Stamp saved, attemptGiveStamp immediately persists it.
    savePersonalStamp(
      "alex",
      {
        iconId: "icon-park-outline-sparkles",
        bgColor: "#FFF0D9",
        iconColor: "#FF813E",
        borderColor: "#FF813E",
      },
      storage,
    );

    const firstGive = attemptGiveStamp(
      {
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        recipientKey: "JC82M24N7P9Q2",
      },
      storage,
    );
    assert.equal(firstGive.ok, true);
    assert.equal(firstGive.stamp.giverKey, "alex");
    assert.equal(firstGive.stamp.giverHandle, "alexmorgan");
    assert.equal(hasGivenStamp("alex", "JC82M24N7P9Q2", [], storage), true);

    // Non-revocable at-most-once per recipient: repeating for Jane fails.
    const duplicate = attemptGiveStamp(
      {
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        recipientKey: "JC82M24N7P9Q2",
      },
      storage,
    );
    assert.deepEqual(duplicate, { ok: false, reason: "already-given" });

    // Stamping a different recipient (Floyd) still succeeds independently.
    const giveToFloyd = attemptGiveStamp(
      {
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        recipientKey: "FM64R8T2V5W9",
      },
      storage,
    );
    assert.equal(giveToFloyd.ok, true);
    assert.equal(hasGivenStamp("alex", "FM64R8T2V5W9", [], storage), true);

    // Self-stamping is blocked even before checking personal Stamp.
    assert.deepEqual(
      attemptGiveStamp(
        {
          giverKey: "new-user",
          giverUsername: "New User",
          recipientKey: "new-user",
        },
        storage,
      ),
      { ok: false, reason: "self" },
    );
  });

  it("completes pending-create-then-give on save and re-resolves already-given Stamps after a later edit", () => {
    const storage = createMemoryStorage();
    const initialDesign = {
      iconId: "icon-park-outline-blossom",
      bgColor: "#FDEAE9",
      iconColor: "#A8245B",
      borderColor: "#A8245B",
      borderStyle: "dashed",
      shape: "scalloped",
    };

    // Pending create-then-give saves the personal Stamp and immediately gives it to Jane.
    const completed = savePersonalStampAndGive(
      {
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        recipientKey: "JC82M24N7P9Q2",
        design: initialDesign,
      },
      storage,
    );

    assert.equal(completed.ok, true);
    assert.equal(completed.personalStamp.iconId, "icon-park-outline-blossom");
    assert.deepEqual(completed.stamp.design, initialDesign);
    assert.equal(hasGivenStamp("alex", "JC82M24N7P9Q2", [], storage), true);

    const receivedBeforeEdit = getReceivedStamps("JC82M24N7P9Q2", [], storage);
    assert.equal(receivedBeforeEdit.length, 1);
    assert.deepEqual(receivedBeforeEdit[0].design, initialDesign);

    // Later, Alex edits their personal Stamp -> Jane's Stamps card & Stamp History update live.
    const updatedDesign = {
      iconId: "icon-park-outline-planet",
      bgColor: "#3B62C6",
      iconColor: "#FF813E",
      borderColor: "#FF813E",
      borderStyle: "solid",
      shape: "circle",
    };
    savePersonalStamp("alex", updatedDesign, storage);

    const receivedAfterEdit = getReceivedStamps("JC82M24N7P9Q2", [], storage);
    assert.equal(receivedAfterEdit.length, 1);
    assert.deepEqual(receivedAfterEdit[0].design, updatedDesign);
  });

  it("maps every received Stamp giver to a Profile target resolving own, pre-seeded mock, and fallback Profiles", () => {
    const storage = createMemoryStorage();
    const currentUser = {
      id: 42,
      friendId: "AM42USER",
      username: "Alex Morgan",
    };

    assert.equal(getStampGiverProfileTarget(null), null);
    assert.equal(getStampGiverProfileTarget({}), null);

    // 1. Signed-in member gives a Stamp to Jane -> clicking their own giver link opens own Profile.
    const given = savePersonalStampAndGive(
      {
        giverKey: currentUser.friendId,
        giverUsername: currentUser.username,
        recipientKey: "JC82M24N7P9Q2",
        design: DEFAULT_STAMP_DESIGN,
      },
      storage,
    );
    const ownTarget = getStampGiverProfileTarget(given.stamp);
    assert.deepEqual(ownTarget, {
      friendId: "AM42USER",
      username: "Alex Morgan",
      handle: "alexmorgan",
    });
    const ownResolved = resolveMemberProfile(ownTarget, currentUser);
    assert.equal(ownResolved.isOwnProfile, true);
    assert.equal(ownResolved.username, "Alex Morgan");

    // 2. Pre-seeded mock profiles from Jane's receivedStamps (ennagraffles, fillipmocap, michalbojchkin).
    const jane = MOCK_PROFILES.find((profile) => profile.id === "JC82M24N7P9Q2");
    const janeStamps = getReceivedStamps(jane.id, jane.receivedStamps, storage);
    for (const handle of ["ennagraffles", "fillipmocap", "michalbojchkin"]) {
      const receipt = janeStamps.find((stamp) => stamp.giverHandle === handle);
      assert.ok(receipt, `Expected stamp from ${handle}`);
      const resolved = resolveMemberProfile(
        getStampGiverProfileTarget(receipt),
        currentUser,
      );
      assert.equal(resolved.isOwnProfile, false);
      assert.equal(resolved.isMockProfile, true);
      assert.equal(resolved.username, handle);
    }

    // 3. Demo seed stamps align giverKey with MOCK_PROFILES friendIds AND resolve fallbacks.
    const demoStamps = getReceivedStamps(
      currentUser.friendId,
      getDemoSeedStampsForMember(currentUser),
      storage,
    );
    const demoEnna = demoStamps.find((stamp) => stamp.giverHandle === "ennagraffles");
    assert.equal(demoEnna.giverKey, "EG41K92M3N7P1");
    assert.equal(demoEnna.giverUsername, "ennagraffles");
    const resolvedDemoEnna = resolveMemberProfile(
      getStampGiverProfileTarget(demoEnna),
      currentUser,
    );
    assert.equal(resolvedDemoEnna.isMockProfile, true);
    assert.equal(resolvedDemoEnna.id, "EG41K92M3N7P1");

    const demoFillip = demoStamps.find((stamp) => stamp.giverHandle === "fillipmocap");
    assert.equal(demoFillip.giverKey, "FM72P84Q6R1S5");
    const demoMichal = demoStamps.find((stamp) => stamp.giverHandle === "michalbojchkin");
    assert.equal(demoMichal.giverKey, "MB58T31V9W4X2");

    // Empty seedStamps stays empty (live users & empty mock profiles are never injected with demo stamps).
    assert.deepEqual(getReceivedStamps(currentUser.friendId, [], storage), []);

    const demoMarcus = demoStamps.find((stamp) => stamp.giverHandle === "marcuslee");
    const resolvedMarcus = resolveMemberProfile(
      getStampGiverProfileTarget(demoMarcus),
      currentUser,
    );
    assert.equal(resolvedMarcus.isOwnProfile, false);
    assert.equal(resolvedMarcus.isMockProfile, false);
    assert.equal(resolvedMarcus.username, "Marcus Lee");
  });

  it("allows removing one's own given Stamp (stored or pre-seeded) and giving it again later", () => {
    const storage = createMemoryStorage();
    const seedStamps = [
      {
        id: "seed-floyd",
        giverKey: "FM64R8T2V5W9",
        giverUsername: "Floyd Miles",
        giverHandle: "floydmiles",
        givenAt: "2026-10-05T12:00:00.000Z",
        fallbackDesign: DEFAULT_STAMP_DESIGN,
      },
      {
        id: "seed-ronald",
        giverKey: "RR93X7KL2MBN4",
        giverUsername: "Ronald Richards",
        giverHandle: "ronaldrichards",
        givenAt: "2026-10-01T09:00:00.000Z",
        fallbackDesign: DEFAULT_STAMP_DESIGN,
      },
    ];

    assert.deepEqual(
      removeStamp({ giverKey: "alex", recipientKey: "alex" }, storage),
      { ok: false, reason: "self" },
    );
    assert.deepEqual(
      removeStamp(
        { giverKey: "alex", recipientKey: "JC82M24N7P9Q2", seedStamps },
        storage,
      ),
      { ok: false, reason: "not-given" },
    );

    // 1. Give a fresh Stamp, remove it, and verify other recipients/givers are untouched.
    savePersonalStamp("alex", DEFAULT_STAMP_DESIGN, storage);
    const given = attemptGiveStamp(
      {
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        recipientKey: "JC82M24N7P9Q2",
        seedStamps,
      },
      storage,
    );
    assert.equal(given.ok, true);
    assert.equal(hasGivenStamp("alex", "JC82M24N7P9Q2", seedStamps, storage), true);
    assert.equal(getReceivedStamps("JC82M24N7P9Q2", seedStamps, storage).length, 3);

    const removed = removeStamp(
      {
        giverKey: "alex",
        recipientKey: "JC82M24N7P9Q2",
        seedStamps,
      },
      storage,
    );
    assert.deepEqual(removed, { ok: true });
    assert.equal(hasGivenStamp("alex", "JC82M24N7P9Q2", seedStamps, storage), false);
    assert.equal(getReceivedStamps("JC82M24N7P9Q2", seedStamps, storage).length, 2);

    // Removing again returns not-given, while re-giving succeeds.
    assert.deepEqual(
      removeStamp(
        { giverKey: "alex", recipientKey: "JC82M24N7P9Q2", seedStamps },
        storage,
      ),
      { ok: false, reason: "not-given" },
    );
    const regiven = attemptGiveStamp(
      {
        giverKey: "alex",
        giverUsername: "Alex Morgan",
        recipientKey: "JC82M24N7P9Q2",
        seedStamps,
      },
      storage,
    );
    assert.equal(regiven.ok, true);
    assert.equal(hasGivenStamp("alex", "JC82M24N7P9Q2", seedStamps, storage), true);

    // 2. Removing a pre-seeded Stamp suppresses the seed entry and allows re-giving later.
    savePersonalStamp("FM64R8T2V5W9", DEFAULT_STAMP_DESIGN, storage);
    assert.equal(
      hasGivenStamp("FM64R8T2V5W9", "JC82M24N7P9Q2", seedStamps, storage),
      true,
    );
    const removedSeed = removeStamp(
      {
        giverKey: "FM64R8T2V5W9",
        recipientKey: "JC82M24N7P9Q2",
        seedStamps,
      },
      storage,
    );
    assert.deepEqual(removedSeed, { ok: true });
    assert.equal(
      hasGivenStamp("FM64R8T2V5W9", "JC82M24N7P9Q2", seedStamps, storage),
      false,
    );
    assert.deepEqual(
      getReceivedStamps("JC82M24N7P9Q2", seedStamps, storage).map(
        (stamp) => stamp.giverKey,
      ),
      ["alex", "RR93X7KL2MBN4"],
    );

    const regivenSeed = attemptGiveStamp(
      {
        giverKey: "FM64R8T2V5W9",
        giverUsername: "Floyd Miles",
        recipientKey: "JC82M24N7P9Q2",
        seedStamps,
      },
      storage,
    );
    assert.equal(regivenSeed.ok, true);
    assert.equal(
      hasGivenStamp("FM64R8T2V5W9", "JC82M24N7P9Q2", seedStamps, storage),
      true,
    );
  });
});
