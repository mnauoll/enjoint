import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  Camera,
  Coffee,
  Martini,
  Mountain,
  Smile,
  Utensils,
} from "lucide-react";
import {
  EVENT_CATEGORIES,
  EVENT_TYPES,
  getEventCategoryIcon,
  matchesEventCategory,
  resolveCanonicalCategoryLabel,
} from "./eventTypes.js";

describe("EVENT_CATEGORIES catalog", () => {
  it("defines 18 clearly distinct categories with unique ids, labels, and icons", () => {
    assert.equal(EVENT_CATEGORIES.length, 18);
    assert.deepEqual(
      EVENT_TYPES,
      EVENT_CATEGORIES.map((category) => category.label),
    );

    const ids = new Set(EVENT_CATEGORIES.map((category) => category.id));
    const labels = new Set(EVENT_CATEGORIES.map((category) => category.label));
    const icons = new Set(EVENT_CATEGORIES.map((category) => category.icon));

    assert.equal(ids.size, 18);
    assert.equal(labels.size, 18);
    assert.equal(icons.size, 18);
  });
});

describe("getEventCategoryIcon", () => {
  it("returns the assigned icon for every canonical category and accent/case variants", () => {
    for (const category of EVENT_CATEGORIES) {
      assert.equal(getEventCategoryIcon(category.label), category.icon);
      assert.equal(getEventCategoryIcon(category.id), category.icon);
    }

    assert.equal(getEventCategoryIcon("coffee & cafes"), Coffee);
    assert.equal(getEventCategoryIcon("  BARS & NIGHTLIFE "), Martini);
  });

  it("maps legacy category names and falls back to Smile for unknown values", () => {
    assert.equal(getEventCategoryIcon("Food & Drinks"), Utensils);
    assert.equal(getEventCategoryIcon("Nightlife"), Martini);
    assert.equal(getEventCategoryIcon("Outdoor & Active"), Mountain);
    assert.equal(getEventCategoryIcon("Sightseeing"), Camera);
    assert.equal(getEventCategoryIcon("Social"), Coffee);
    assert.equal(getEventCategoryIcon("Unknown Category"), Smile);
    assert.equal(getEventCategoryIcon(""), Smile);
    assert.equal(getEventCategoryIcon(null), Smile);
  });
});

describe("matchesEventCategory and resolveCanonicalCategoryLabel", () => {
  it("matches exact categories and legacy aliases against the selected filter", () => {
    assert.equal(
      resolveCanonicalCategoryLabel("Outdoor & Active"),
      "Hiking & Nature",
    );
    assert.equal(
      matchesEventCategory("Hiking & Nature", "Hiking & Nature"),
      true,
    );
    assert.equal(
      matchesEventCategory("Outdoor & Active", "Hiking & Nature"),
      true,
    );
    assert.equal(
      matchesEventCategory("Food & Drinks", "Restaurants & Dining"),
      true,
    );
    assert.equal(
      matchesEventCategory("Coffee & Cafés", "Bars & Nightlife"),
      false,
    );
    assert.equal(matchesEventCategory("Coffee & Cafés", ""), true);
  });
});
