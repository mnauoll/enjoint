import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isEventVisibleToGender,
  isFemaleGender,
  matchesEventFilters,
} from "./eventUtils.js";

describe("isFemaleGender", () => {
  it("recognizes Woman and female values case-insensitively", () => {
    assert.equal(isFemaleGender("Woman"), true);
    assert.equal(isFemaleGender("woman"), true);
    assert.equal(isFemaleGender("Female"), true);
    assert.equal(isFemaleGender(" female "), true);
  });

  it("rejects non-female and missing values", () => {
    assert.equal(isFemaleGender("Man"), false);
    assert.equal(isFemaleGender("Other"), false);
    assert.equal(isFemaleGender(""), false);
    assert.equal(isFemaleGender(undefined), false);
    assert.equal(isFemaleGender(null), false);
  });
});

describe("isEventVisibleToGender", () => {
  it("shows general events to everyone and women-only events only to female accounts", () => {
    const openEvent = { id: 1, womenOnly: false };
    const womenOnlyEvent = { id: 2, womenOnly: true };

    assert.equal(isEventVisibleToGender(openEvent, "Man"), true);
    assert.equal(isEventVisibleToGender(openEvent, "Other"), true);
    assert.equal(isEventVisibleToGender(openEvent, "Woman"), true);

    assert.equal(isEventVisibleToGender(womenOnlyEvent, "Woman"), true);
    assert.equal(isEventVisibleToGender(womenOnlyEvent, "female"), true);
    assert.equal(isEventVisibleToGender(womenOnlyEvent, "Man"), false);
    assert.equal(isEventVisibleToGender(womenOnlyEvent, "Other"), false);
    assert.equal(isEventVisibleToGender(womenOnlyEvent, undefined), false);
  });
});

describe("matchesEventFilters (womenOnly)", () => {
  const openEvent = { id: 1, category: "Sports & Fitness", womenOnly: false };
  const womenOnlyEvent = { id: 2, category: "Sports & Fitness", womenOnly: true };

  it("applies the womenOnly filter for female accounts", () => {
    assert.equal(
      matchesEventFilters(womenOnlyEvent, { womenOnly: true }, { userGender: "Woman" }),
      true,
    );
    assert.equal(
      matchesEventFilters(openEvent, { womenOnly: true }, { userGender: "Woman" }),
      false,
    );
  });

  it("ignores the womenOnly filter for non-female or unregistered accounts", () => {
    assert.equal(
      matchesEventFilters(openEvent, { womenOnly: true }, { userGender: "Man" }),
      true,
    );
    assert.equal(
      matchesEventFilters(openEvent, { womenOnly: true }, { userGender: "Other" }),
      true,
    );
    assert.equal(
      matchesEventFilters(openEvent, { womenOnly: true }, { userGender: undefined }),
      true,
    );
  });
});
