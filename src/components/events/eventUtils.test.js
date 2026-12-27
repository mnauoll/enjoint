import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  EVENT_COMMENTS_MAX_LENGTH,
  EVENT_DESCRIPTION_MAX_LENGTH,
  getEventTextLengthError,
  isEventVisibleToGender,
  isFemaleGender,
  matchesEventFilters,
} from "./eventUtils.js";
import { formatApiErrorDetail } from "../../api.js";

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

describe("getEventTextLengthError", () => {
  it("allows descriptions up to 5000 characters and comments up to 2000 characters", () => {
    assert.equal(EVENT_DESCRIPTION_MAX_LENGTH, 5000);
    assert.equal(EVENT_COMMENTS_MAX_LENGTH, 2000);
    assert.equal(
      getEventTextLengthError({
        description: "a".repeat(5000),
        comments: "b".repeat(2000),
      }),
      "",
    );
  });

  it("returns field-specific errors when description or comments exceed limits", () => {
    assert.equal(
      getEventTextLengthError({ description: "a".repeat(5001) }),
      "Description should have at most 5000 characters.",
    );
    assert.equal(
      getEventTextLengthError({ comments: "b".repeat(2001) }),
      "Comments should have at most 2000 characters.",
    );
  });
});

describe("formatApiErrorDetail", () => {
  it("replaces generic String validation messages with humanized field names", () => {
    assert.equal(
      formatApiErrorDetail(
        [
          {
            loc: ["body", "description"],
            msg: "String should have at most 5000 characters",
          },
          {
            loc: ["body", "comments"],
            msg: "String should have at most 2000 characters",
          },
        ],
        422,
      ),
      "Description should have at most 5000 characters; Comments should have at most 2000 characters",
    );
  });

  it("prefixes non-String validation errors with humanized field names", () => {
    assert.equal(
      formatApiErrorDetail(
        [{ loc: ["body", "people"], msg: "Input should be greater than 0" }],
        422,
      ),
      "People: Input should be greater than 0",
    );
  });
});
