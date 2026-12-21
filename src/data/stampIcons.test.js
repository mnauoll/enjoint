import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_STAMP_ICON_ID,
  STAMP_ICONS,
  getStampIcon,
  hasStampIcon,
} from "./stampIcons.js";

const EXPECTED_56_SLUGS = [
  "icon-park-outline-peach",
  "fluent-animal-turtle-24-regular",
  "iconoven-flower",
  "icon-park-outline-pear",
  "fluent-animal-rabbit-24-regular",
  "coolicons-sun-duotone-sharp",
  "icon-park-outline-sunshade",
  "icon-park-outline-planet",
  "iconaut-ai-agent",
  "andrsrxn-game-controller",
  "iconaut-camera",
  "icon-park-outline-sunset",
  "icon-park-outline-smiling-face",
  "iconaut-eye",
  "icon-park-outline-blossom",
  "icon-park-outline-bone",
  "iconaut-chess-queen",
  "icon-park-outline-toxins",
  "icon-park-outline-sunrise",
  "icon-park-outline-carrot",
  "icon-park-outline-christmas-tree-one",
  "icon-park-outline-coconut-tree",
  "icon-park-outline-trace",
  "icon-park-outline-natural-mode",
  "icon-park-outline-crown-three",
  "icon-park-outline-high-heeled-shoes",
  "icon-park-outline-deer",
  "icon-park-outline-ghost",
  "icon-park-outline-umbrella",
  "icon-park-outline-flash-payment",
  "icon-park-solid-high-heeled-shoes",
  "icon-park-outline-diamond",
  "fluent-animal-paw-print-16-filled",
  "healthicons-animal-bat",
  "famicons-flower-outline",
  "icon-park-outline-airplane",
  "eva-sun-fill",
  "fa7-solid-snowman",
  "hugeicons-fish-food",
  "fluent-food-pizza-24-filled",
  "fluent-food-egg-16-regular",
  "icon-park-outline-camp",
  "iconaut-chess-knight",
  "iconaut-badge-code",
  "iconaut-bluesky",
  "icon-park-outline-crab",
  "icon-park-outline-castle",
  "icon-park-outline-cattle",
  "icon-park-outline-cat",
  "icon-park-outline-dolphin",
  "icon-park-outline-duck",
  "icon-park-outline-croissant",
  "icon-park-outline-cruise",
  "icon-park-outline-female",
  "icon-park-outline-frog",
  "icon-park-outline-elephant",
];

describe("stampIcons catalog", () => {
  it("bundles all 56 original Figma stamp icons first plus extended icons with coconut tree as default", () => {
    assert.ok(STAMP_ICONS.length > 56);
    assert.equal(STAMP_ICONS.length, 88);
    assert.deepEqual(
      STAMP_ICONS.slice(0, 56).map((icon) => icon.id),
      EXPECTED_56_SLUGS,
    );
    const uniqueIds = new Set(STAMP_ICONS.map((icon) => icon.id));
    assert.equal(uniqueIds.size, STAMP_ICONS.length);
    assert.equal(DEFAULT_STAMP_ICON_ID, "icon-park-outline-coconut-tree");
    assert.equal(
      STAMP_ICONS.find((icon) => icon.id === "icon-park-solid-high-heeled-shoes")?.label,
      "Koala",
    );
    assert.equal(
      STAMP_ICONS.find((icon) => icon.id === "icon-park-outline-female")?.label,
      "Fire",
    );
  });

  it("provides valid vector primitives inheriting currentColor for every icon", () => {
    const allowedTags = new Set([
      "path",
      "circle",
      "ellipse",
      "rect",
      "line",
      "polyline",
      "polygon",
    ]);

    for (const icon of STAMP_ICONS) {
      assert.ok(icon.label && icon.label.trim().length > 0, `missing label on ${icon.id}`);
      assert.ok(
        Array.isArray(icon.elements) && icon.elements.length > 0,
        `missing SVG elements on ${icon.id}`,
      );
      for (const el of icon.elements) {
        assert.ok(allowedTags.has(el.tag), `invalid SVG tag ${el.tag} on ${icon.id}`);
        if (el.attrs?.stroke) {
          assert.ok(
            el.attrs.stroke === "currentColor" || el.attrs.stroke === "none",
            `unexpected stroke ${el.attrs.stroke} on ${icon.id}`,
          );
        }
        if (el.attrs?.fill) {
          assert.ok(
            el.attrs.fill === "currentColor" || el.attrs.fill === "none",
            `unexpected fill ${el.attrs.fill} on ${icon.id}`,
          );
        }
      }
    }
  });

  it("resolves fallback aliases (coffee, clover, music) and unknown IDs gracefully", () => {
    assert.equal(hasStampIcon("icon-park-outline-coconut-tree"), true);
    assert.equal(hasStampIcon("coffee"), true);
    assert.equal(hasStampIcon("clover"), true);
    assert.equal(hasStampIcon("music"), true);
    assert.equal(hasStampIcon("non-existent-id"), false);

    assert.equal(getStampIcon("coffee").id, "coffee");
    assert.equal(getStampIcon("music").id, "music");
    assert.equal(getStampIcon("non-existent-id").id, DEFAULT_STAMP_ICON_ID);
  });
});
